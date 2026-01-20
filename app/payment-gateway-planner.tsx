import React, { useState } from "react";
import {
  ShoppingCart,
  Wallet,
  CheckCircle,
  Clock,
  Bell,
  ArrowRight,
  Code,
  Zap,
} from "lucide-react";

const IntegrationFlowDiagram = () => {
  const [activeFlow, setActiveFlow] = useState("checkout");
  const [selectedStep, setSelectedStep] = useState(null);

  const flows = {
    checkout: {
      title: "Checkout Flow",
      description: "Customer purchases item on marketplace",
      steps: [
        {
          id: 1,
          actor: "Customer",
          action: "Adds item to cart & clicks checkout",
          icon: ShoppingCart,
          color: "blue",
          details: {
            frontend: "React marketplace cart page",
            trigger: "onClick checkout button",
            data: "{ items: [], totalAmount: 100 }",
          },
        },
        {
          id: 2,
          actor: "Marketplace Frontend",
          action: "Calls backend API to create payment",
          icon: Code,
          color: "purple",
          details: {
            endpoint: "POST /api/orders/create",
            payload: "{ orderId, amount, currency: 'USDC', network: 'ETH' }",
            response: "{ paymentId, depositAddress, qrCode, expiresAt }",
          },
        },
        {
          id: 3,
          actor: "Marketplace Backend",
          action: "Calls your SDK: createPayment()",
          icon: Zap,
          color: "cyan",
          details: {
            code: "await paymentSDK.createPayment({ amount: 100, currency: 'USDC', network: 'ETH' })",
            returns: "{ paymentId, address, expiresAt }",
            storage: "Save payment to marketplace database",
          },
        },
        {
          id: 4,
          actor: "Payment Gateway",
          action: "Generates unique deposit address",
          icon: Wallet,
          color: "green",
          details: {
            process: "Creates temporary wallet or uses pooled address",
            database: "Stores in payments table",
            monitoring: "Starts blockchain listener for this address",
          },
        },
        {
          id: 5,
          actor: "Marketplace Frontend",
          action: "Shows payment modal with QR code",
          icon: Code,
          color: "purple",
          details: {
            display: "QR code with deposit address",
            info: "Amount: 100 USDC, Network: Ethereum",
            timer: "Countdown: expires in 15 minutes",
            wallet: "WalletConnect integration option",
          },
        },
        {
          id: 6,
          actor: "Customer",
          action: "Sends USDC from their wallet",
          icon: Wallet,
          color: "blue",
          details: {
            options: [
              "MetaMask",
              "Trust Wallet",
              "Coinbase Wallet",
              "WalletConnect",
            ],
            transaction: "Sends 100 USDC to deposit address",
            confirmation: "Waits for transaction confirmation",
          },
        },
        {
          id: 7,
          actor: "Payment Gateway",
          action: "Detects transaction on blockchain",
          icon: Zap,
          color: "cyan",
          details: {
            monitoring: "Block listener detects incoming transaction",
            validation: "Verifies amount, currency, sender",
            confirmations: "Waits for 12 confirmations (Ethereum)",
          },
        },
        {
          id: 8,
          actor: "Payment Gateway",
          action: "Sends webhook to marketplace",
          icon: Bell,
          color: "green",
          details: {
            webhook: "POST https://marketplace.com/webhooks/payment",
            payload:
              "{ event: 'payment.confirmed', paymentId, txHash, status }",
            signature: "HMAC-SHA256 signature for verification",
          },
        },
        {
          id: 9,
          actor: "Marketplace Backend",
          action: "Processes webhook & fulfills order",
          icon: CheckCircle,
          color: "purple",
          details: {
            verification: "Verify webhook signature",
            update: "Update order status to 'paid'",
            fulfillment: "Trigger order processing, send confirmation email",
          },
        },
        {
          id: 10,
          actor: "Customer",
          action: "Receives order confirmation",
          icon: CheckCircle,
          color: "blue",
          details: {
            notification: "Email and in-app notification",
            status: "Order status: Processing",
            tracking: "Access to order tracking page",
          },
        },
      ],
    },
    walletConnect: {
      title: "WalletConnect Integration",
      description: "One-click payment with connected wallet",
      steps: [
        {
          id: 1,
          actor: "Customer",
          action: "Clicks 'Pay with Crypto' button",
          icon: ShoppingCart,
          color: "blue",
          details: {
            button: "Pay with Crypto (USDC/USDT)",
            options: "Select network (Ethereum/BSC)",
            integration: "WalletConnect modal opens",
          },
        },
        {
          id: 2,
          actor: "Marketplace Frontend",
          action: "Initiates WalletConnect session",
          icon: Code,
          color: "purple",
          details: {
            library: "@walletconnect/web3-provider",
            qrCode: "Display QR for mobile wallets",
            connection: "Connects to user's wallet",
          },
        },
        {
          id: 3,
          actor: "Marketplace Backend",
          action: "Prepares transaction via SDK",
          icon: Zap,
          color: "cyan",
          details: {
            method:
              "await paymentSDK.prepareTransaction({ to, amount, currency })",
            returns: "{ to, value, data, gasEstimate }",
            validation: "Validates amount and recipient",
          },
        },
        {
          id: 4,
          actor: "Customer Wallet",
          action: "User approves & signs transaction",
          icon: Wallet,
          color: "blue",
          details: {
            approval: "User reviews transaction details",
            signature: "Signs transaction with private key",
            broadcast: "Wallet broadcasts to blockchain",
          },
        },
        {
          id: 5,
          actor: "Payment Gateway",
          action: "Monitors transaction confirmation",
          icon: Clock,
          color: "cyan",
          details: {
            tracking: "Real-time transaction monitoring",
            status: "pending → confirmed → completed",
            webhooks: "Sends status updates to marketplace",
          },
        },
        {
          id: 6,
          actor: "Marketplace",
          action: "Order completed & fulfilled",
          icon: CheckCircle,
          color: "green",
          details: {
            update: "Order marked as paid",
            processing: "Begin order fulfillment",
            notification: "Customer receives confirmation",
          },
        },
      ],
    },
    payout: {
      title: "Merchant Payout Flow",
      description: "Marketplace pays seller in stablecoins",
      steps: [
        {
          id: 1,
          actor: "Seller",
          action: "Requests payout from earnings",
          icon: Wallet,
          color: "blue",
          details: {
            dashboard: "Seller dashboard shows available balance",
            action: "Click 'Withdraw to Crypto Wallet'",
            input: "Enter wallet address and amount",
          },
        },
        {
          id: 2,
          actor: "Marketplace Backend",
          action: "Validates payout request",
          icon: Code,
          color: "purple",
          details: {
            checks: [
              "Sufficient balance",
              "Valid wallet address",
              "KYC verified",
            ],
            limits: "Daily/monthly withdrawal limits",
            fees: "Calculate network fees",
          },
        },
        {
          id: 3,
          actor: "Marketplace Backend",
          action: "Calls SDK: sendStablecoin()",
          icon: Zap,
          color: "cyan",
          details: {
            method:
              "await paymentSDK.sendStablecoin({ to, amount, currency, network })",
            security: "Requires 2FA or admin approval for large amounts",
            queue: "Adds to payout queue if batching",
          },
        },
        {
          id: 4,
          actor: "Payment Gateway",
          action: "Executes blockchain transaction",
          icon: Zap,
          color: "green",
          details: {
            wallet: "From hot wallet or treasury",
            gas: "Estimates and applies optimal gas price",
            broadcast: "Sends transaction to blockchain",
          },
        },
        {
          id: 5,
          actor: "Payment Gateway",
          action: "Confirms transaction & webhooks",
          icon: Bell,
          color: "cyan",
          details: {
            confirmation: "Waits for block confirmations",
            webhook: "Sends payout.completed event",
            record: "Updates transaction history",
          },
        },
        {
          id: 6,
          actor: "Seller",
          action: "Receives funds in wallet",
          icon: CheckCircle,
          color: "blue",
          details: {
            notification: "Email: 'Payout completed'",
            explorer: "Link to blockchain explorer",
            balance: "Can verify in their wallet",
          },
        },
      ],
    },
  };

  const currentFlow = flows[activeFlow];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 overflow-hidden">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-8">
            <h1 className="text-4xl font-bold text-white mb-2">
              SDK Integration Flow
            </h1>
            <p className="text-purple-100 text-lg">
              How React Marketplaces Integrate Your Payment Gateway
            </p>
          </div>

          {/* Flow Selector */}
          <div className="p-6 bg-white/5 border-b border-white/10">
            <div className="flex gap-4 flex-wrap">
              {Object.keys(flows).map((key) => (
                <button
                  key={key}
                  onClick={() => {
                    setActiveFlow(key);
                    setSelectedStep(null);
                  }}
                  className={`px-6 py-3 rounded-lg font-medium transition-all ${
                    activeFlow === key
                      ? "bg-purple-600 text-white shadow-lg scale-105"
                      : "bg-white/10 text-gray-300 hover:bg-white/20"
                  }`}
                >
                  {flows[key].title}
                </button>
              ))}
            </div>
            <p className="text-gray-300 mt-4 text-sm">
              {currentFlow.description}
            </p>
          </div>

          {/* Flow Diagram */}
          <div className="p-8">
            <div className="space-y-4">
              {currentFlow.steps.map((step, index) => {
                const Icon = step.icon;
                const isSelected = selectedStep === step.id;

                return (
                  <div key={step.id}>
                    <div
                      onClick={() =>
                        setSelectedStep(isSelected ? null : step.id)
                      }
                      className={`cursor-pointer transition-all duration-300 ${
                        isSelected ? "scale-102" : "hover:scale-101"
                      }`}
                    >
                      <div
                        className={`flex items-start gap-4 p-5 rounded-xl border-2 ${
                          isSelected
                            ? "bg-white/15 border-purple-400 shadow-lg"
                            : "bg-white/5 border-white/10 hover:bg-white/10"
                        }`}
                      >
                        <div
                          className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-white font-bold bg-${step.color}-600`}
                        >
                          {step.id}
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <Icon
                              className={`text-${step.color}-400`}
                              size={24}
                            />
                            <h3 className="text-lg font-semibold text-white">
                              {step.actor}
                            </h3>
                          </div>
                          <p className="text-gray-300">{step.action}</p>

                          {isSelected && (
                            <div className="mt-4 space-y-2 bg-black/30 rounded-lg p-4">
                              {Object.keys(step.details).map((key) => (
                                <div
                                  key={key}
                                  className="border-l-2 border-purple-500 pl-3"
                                >
                                  <div className="text-xs font-semibold text-purple-300 uppercase mb-1">
                                    {key}
                                  </div>
                                  <div className="text-sm text-gray-200 font-mono">
                                    {Array.isArray(step.details[key]) ? (
                                      <ul className="list-disc list-inside space-y-1">
                                        {step.details[key].map((item, i) => (
                                          <li key={i}>{item}</li>
                                        ))}
                                      </ul>
                                    ) : (
                                      step.details[key]
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <ArrowRight
                          className={`flex-shrink-0 text-${step.color}-400 ${isSelected ? "rotate-90" : ""} transition-transform`}
                          size={24}
                        />
                      </div>
                    </div>

                    {index < currentFlow.steps.length - 1 && (
                      <div className="flex justify-center my-2">
                        <div className="w-1 h-6 bg-gradient-to-b from-purple-500/50 to-pink-500/50 rounded-full"></div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Code Examples */}
          <div className="p-8 bg-white/5 border-t border-white/10">
            <h2 className="text-2xl font-bold text-white mb-6">
              Integration Code Examples
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Backend Integration */}
              <div className="bg-black/40 rounded-lg p-6 border border-purple-500/30">
                <h3 className="text-lg font-semibold text-purple-300 mb-4">
                  Backend (Node.js/NestJS)
                </h3>
                <pre className="text-sm text-gray-300 overflow-x-auto">
                  {`// Install SDK (example package name)
// npm install your-payment-sdk

// Initialize (pseudocode showing SDK usage pattern)
// const sdk = new PaymentSDK({
//   apiKey: process.env.PAYMENT_API_KEY,
//   network: 'mainnet'
// });

// Create payment endpoint
app.post('/api/orders/create', async (req, res) => {
  const { orderId, amount, currency } = req.body;
  
  // Call your payment gateway API
  const response = await fetch('https://payment-api.com/payments', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + process.env.API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      amount: amount,
      currency: currency, // 'USDC' or 'USDT'
      network: 'ETH', // or 'BSC'
      orderId: orderId,
      webhookUrl: 'https://myapp.com/webhooks/payment',
      expiresIn: 900 // 15 minutes
    })
  });
  
  const payment = await response.json();
  
  res.json({
    paymentId: payment.id,
    depositAddress: payment.address,
    qrCode: payment.qrCode,
    expiresAt: payment.expiresAt
  });
});

// Handle webhook
app.post('/webhooks/payment', async (req, res) => {
  // Verify signature using HMAC
  const crypto = require('crypto');
  const signature = req.headers['x-signature'];
  const payload = JSON.stringify(req.body);
  
  const expectedSig = crypto
    .createHmac('sha256', process.env.WEBHOOK_SECRET)
    .update(payload)
    .digest('hex');
  
  if (signature !== expectedSig) {
    return res.status(401).send('Invalid signature');
  }
  
  const { event, paymentId, status } = req.body;
  
  if (event === 'payment.confirmed') {
    // Update order status
    await updateOrder(paymentId, 'paid');
    // Fulfill order
    await fulfillOrder(paymentId);
  }
  
  res.status(200).send('OK');
});`}
                </pre>
              </div>

              {/* Frontend Integration */}
              <div className="bg-black/40 rounded-lg p-6 border border-pink-500/30">
                <h3 className="text-lg font-semibold text-pink-300 mb-4">
                  Frontend (React)
                </h3>
                <pre className="text-sm text-gray-300 overflow-x-auto">
                  {`import { useState } from 'react';

function CheckoutPage() {
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    setLoading(true);
    
    const response = await fetch('/api/orders/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: 'ORD-123',
        amount: 100,
        currency: 'USDC',
        network: 'ETH'
      })
    });
    
    const data = await response.json();
    setPayment(data);
    setLoading(false);
    
    // Poll for payment status
    pollPaymentStatus(data.paymentId);
  };

  const pollPaymentStatus = async (paymentId) => {
    const interval = setInterval(async () => {
      const response = await fetch(
        \`/api/payments/\${paymentId}/status\`
      );
      const { status } = await response.json();
      
      if (status === 'confirmed') {
        clearInterval(interval);
        // Show success, redirect to order page
        window.location.href = '/order/success';
      }
    }, 5000); // Check every 5 seconds
  };

  return (
    <div>
      {!payment ? (
        <button onClick={handleCheckout}>
          Pay with Crypto
        </button>
      ) : (
        <div className="payment-modal">
          <h2>Send {payment.amount} USDC</h2>
          {/* Display QR code using img tag with API */}
          <img 
            src={\`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=\${payment.depositAddress}\`}
            alt="Payment QR Code"
          />
          <p>Address: {payment.depositAddress}</p>
          <p>Network: Ethereum</p>
          <CountdownTimer expiresAt={payment.expiresAt} />
        </div>
      )}
    </div>
  );
}`}
                </pre>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Reference */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/10">
            <h3 className="font-semibold text-white mb-2">SDK Methods</h3>
            <ul className="text-sm text-gray-300 space-y-1 font-mono">
              <li>• createPayment()</li>
              <li>• getPayment()</li>
              <li>• sendStablecoin()</li>
              <li>• verifyWebhook()</li>
              <li>• getBalance()</li>
            </ul>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/10">
            <h3 className="font-semibold text-white mb-2">Webhook Events</h3>
            <ul className="text-sm text-gray-300 space-y-1 font-mono">
              <li>• payment.created</li>
              <li>• payment.pending</li>
              <li>• payment.confirmed</li>
              <li>• payment.expired</li>
              <li>• payout.completed</li>
            </ul>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/10">
            <h3 className="font-semibold text-white mb-2">Required Setup</h3>
            <ul className="text-sm text-gray-300 space-y-1">
              <li>✓ API key from dashboard</li>
              <li>✓ Webhook endpoint (HTTPS)</li>
              <li>✓ Database for orders</li>
              <li>✓ WalletConnect (optional)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntegrationFlowDiagram;
