const md5 = require('md5');
const { ethers } = require('ethers');
const Ticket = require('../models/Ticket'); 
const User = require('../models/User');

// Environment Variables
const MERCHANT_ID = process.env.PAYHERE_MERCHANT_ID;
const MERCHANT_SECRET = process.env.PAYHERE_MERCHANT_SECRET;
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
const RPC_URL = process.env.RPC_URL;

// Minimal ABI for Minting (matches deployed contract)
const ABI = [
    "function mintTicket(address to, uint256 eventId) public"
];

// @desc    Generate PayHere Hash
// @route   POST /api/payment/hash
const createPaymentHash = (req, res) => {
    const { order_id, amount, currency } = req.body;

    if (!order_id || !amount || !currency) {
        return res.status(400).json({ message: "Missing required fields" });
    }

    console.log('=== PayHere Hash Generation ===');
    console.log('Input:', { order_id, amount, currency });
    console.log('Merchant ID:', MERCHANT_ID);

    // Hash Formula from PayHere Documentation:
    // hash = to_upper_case(md5(merchant_id + order_id + amount + currency + to_upper_case(md5(merchant_secret))))
    
    // Format amount exactly as per PayHere docs: toLocaleString with comma removal
    const amountFormated = parseFloat(amount)
        .toLocaleString('en-us', { minimumFractionDigits: 2 })
        .replaceAll(',', '');
    
    const hashedSecret = md5(MERCHANT_SECRET).toString().toUpperCase();
    const hashString = MERCHANT_ID + order_id + amountFormated + currency + hashedSecret;
    const hash = md5(hashString).toString().toUpperCase();

    console.log('Formatted Amount:', amountFormated);
    console.log('Hashed Secret:', hashedSecret);
    console.log('Hash String:', MERCHANT_ID + order_id + amountFormated + currency + '[HASHED_SECRET]');
    console.log('Generated Hash:', hash);
    console.log('==============================');

    res.json({ 
        hash, 
        merchant_id: MERCHANT_ID 
    });
};

// @desc    Mint Ticket (Called after successful payment)
// @route   POST /api/payment/mint
const mintTicket = async (req, res) => {
    const { walletAddress, eventId } = req.body;

    if (!walletAddress || !eventId) {
        return res.status(400).json({ message: "Missing wallet or event ID" });
    }

    try {
        console.log(`Starting Mint for ${walletAddress}...`);

        // Convert MongoDB ObjectId string to uint256 for contract
        // Use BigInt from hex representation of the ObjectId
        let eventIdForContract;
        if (typeof eventId === 'string' && eventId.length === 24) {
            // MongoDB ObjectId: convert hex string to BigInt
            eventIdForContract = ethers.BigNumber.from('0x' + eventId.substring(0, 16));
            console.log(`Converted ObjectId ${eventId} to uint256: ${eventIdForContract.toString()}`);
        } else {
            // Already a number
            eventIdForContract = eventId;
        }

        // 1. Setup Admin Wallet
        const provider = new ethers.providers.JsonRpcProvider(RPC_URL);
        const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
        const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, wallet);

        // 1a. Diagnostics to help identify common failures
        const [network, adminAddress, adminBalanceWei, code] = await Promise.all([
            provider.getNetwork(),
            wallet.getAddress(),
            provider.getBalance(wallet.address),
            provider.getCode(CONTRACT_ADDRESS),
        ]);
        const adminBalance = ethers.utils.formatEther(adminBalanceWei);
        console.log('Mint diagnostics:', {
            network: network && { name: network.name, chainId: network.chainId },
            adminAddress,
            adminBalanceETH: adminBalance,
            hasContractCode: code && code !== '0x',
        });

        if (!code || code === '0x') {
            return res.status(400).json({
                message: 'Contract address has no code on this network. Check CONTRACT_ADDRESS and RPC_URL.',
            });
        }
        if (Number(adminBalance) <= 0) {
            return res.status(400).json({
                message: 'Admin wallet has 0 balance. Fund PRIVATE_KEY with testnet MATIC to pay gas.',
            });
        }

        // 2. Mint (static pre-check to catch permission/logic errors)
        try {
            await contract.callStatic.mintTicket(walletAddress, eventIdForContract);
        } catch (staticErr) {
            console.error('callStatic revert (likely permission/logic issue):', staticErr.message || staticErr);
            return res.status(400).json({
                message: 'Mint would revert. Check contract permissions (onlyOwner/roles) and eventId validity.',
                details: staticErr.message || String(staticErr),
            });
        }

        // Select EIP-1559 fees to satisfy Amoy minimum tip
        const feeData = await provider.getFeeData();
        const minPriority = ethers.utils.parseUnits('25', 'gwei');
        const defaultBase = ethers.utils.parseUnits('25', 'gwei');
        const priorityFee = feeData.maxPriorityFeePerGas && feeData.maxPriorityFeePerGas.gt(minPriority)
            ? feeData.maxPriorityFeePerGas
            : minPriority;
        const inferredBase = (feeData.maxFeePerGas && feeData.maxPriorityFeePerGas)
            ? feeData.maxFeePerGas.sub(feeData.maxPriorityFeePerGas)
            : (feeData.gasPrice || defaultBase);
        const maxFee = inferredBase.mul(2).add(priorityFee);
        console.log('Selected fees (wei):', {
            priorityFee: priorityFee.toString(),
            maxFee: maxFee.toString(),
        });

        const tx = await contract.mintTicket(walletAddress, eventIdForContract, {
            gasLimit: ethers.BigNumber.from('500000'),
            maxPriorityFeePerGas: priorityFee,
            maxFeePerGas: maxFee,
        });
        console.log(`Mint Transaction Sent: ${tx.hash}`);

        // 3. Wait for confirmation
        await tx.wait();
        console.log("Mint Successful on Blockchain!");

        // Save to database
        const newTicket = await Ticket.create({
            user: req.user._id,      // From auth middleware
            event: eventId,            // Now a valid MongoDB ObjectId from client
            walletAddress: walletAddress,
            tokenId: "1",            // TODO: Parse from receipt.logs
            txHash: tx.hash
        });

        res.json({ success: true, txHash: tx.hash, ticket: newTicket });

    } catch (error) {
        console.error("Mint Error:", error);
        res.status(500).json({ message: "Minting Failed", error: error.message });
    }
};

// @desc    Handle PayHere Payment Notification (Server Callback)
// @route   POST /api/payment/notify
const paymentNotify = (req, res) => {
    const {
        merchant_id,
        order_id,
        payment_id,
        payhere_amount,
        payhere_currency,
        status_code,
        md5sig,
        custom_1,
        custom_2,
        method
    } = req.body;

    console.log('=== PayHere Payment Notification ===');
    console.log('Order ID:', order_id);
    console.log('Payment ID:', payment_id);
    console.log('Amount:', payhere_amount);
    console.log('Status Code:', status_code);
    console.log('Method:', method);

    // Verify the payment notification signature
    const hashedSecret = md5(MERCHANT_SECRET).toString().toUpperCase();
    const localMd5sig = md5(
        merchant_id + 
        order_id + 
        payhere_amount + 
        payhere_currency + 
        status_code + 
        hashedSecret
    ).toString().toUpperCase();

    console.log('Received md5sig:', md5sig);
    console.log('Computed md5sig:', localMd5sig);

    if (localMd5sig !== md5sig) {
        console.error('❌ Payment notification signature verification failed!');
        return res.status(400).send('Invalid signature');
    }

    console.log('✅ Payment notification verified');

    // Handle payment status
    switch (parseInt(status_code)) {
        case 2:
            console.log('✅ Payment SUCCESS');
            // TODO: Update database - mark order as paid
            // TODO: Trigger NFT minting automatically here if needed
            break;
        case 0:
            console.log('⏳ Payment PENDING');
            break;
        case -1:
            console.log('❌ Payment CANCELED');
            break;
        case -2:
            console.log('❌ Payment FAILED');
            break;
        case -3:
            console.log('⚠️ Payment CHARGEDBACK');
            break;
        default:
            console.log('❓ Unknown status code:', status_code);
    }

    console.log('====================================');
    
    // Must respond with 200 OK to acknowledge receipt
    res.status(200).send('OK');
};

module.exports = { createPaymentHash, mintTicket, paymentNotify };