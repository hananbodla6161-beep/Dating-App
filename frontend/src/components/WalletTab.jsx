import React, { useState } from 'react';
import { CreditCard, Sparkles, Plus, CheckCircle, Receipt, X, ShieldCheck, Landmark } from 'lucide-react';

function WalletTab({ wallet, onUpdateWallet }) {
  const [purchaseSuccess, setPurchaseSuccess] = useState(null);
  const [selectedBundle, setSelectedBundle] = useState(null); // bundles user clicked
  const [paymentMethod, setPaymentMethod] = useState('saved_card'); // 'saved_card', 'new_card', 'bank_transfer'
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');
  
  // Card input states
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [cardError, setCardError] = useState('');

  if (!wallet) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  const bundles = [
    { id: 'b1', credits: 500, price: 29.99, title: "Executive Tier" },
    { id: 'b2', credits: 1200, price: 59.99, title: "VIP Tier", popular: true },
    { id: 'b3', credits: 3000, price: 119.99, title: "Royale Tier" }
  ];

  // Card formatting helpers
  const handleCardNumberChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').substring(0, 16);
    const formattedValue = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formattedValue);
    setCardError('');
  };

  const handleExpiryChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').substring(0, 4);
    let formattedValue = value;
    if (value.length > 2) {
      formattedValue = `${value.substring(0, 2)}/${value.substring(2, 4)}`;
    }
    setCardExpiry(formattedValue);
    setCardError('');
  };

  const handleCVVChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').substring(0, 3);
    setCardCVV(value);
    setCardError('');
  };

  const handleBuyCredits = async () => {
    if (!selectedBundle) return;

    // Validate inputs if 'new_card' is chosen
    if (paymentMethod === 'new_card') {
      const cleanNum = cardNumber.replace(/\s/g, '');
      if (cleanNum.length !== 16) {
        setCardError('Please enter a valid 16-digit card number.');
        return;
      }
      if (!cardHolder.trim()) {
        setCardError('Please enter the cardholder name.');
        return;
      }
      if (cardExpiry.length !== 5) {
        setCardError('Enter expiry in MM/YY format.');
        return;
      }
      if (cardCVV.length !== 3) {
        setCardError('Enter a valid 3-digit CVV.');
        return;
      }
    }

    setIsProcessing(true);
    setCardError('');

    // Simulate mock checkout processing steps
    const steps = [
      'Contacting dummy gateway...',
      'Verifying account balance...',
      'Authorizing transaction...',
      'Completed!'
    ];

    for (let i = 0; i < steps.length; i++) {
      setProcessingStatus(steps[i]);
      await new Promise(resolve => setTimeout(resolve, 600));
    }

    try {
      const res = await fetch('/api/wallet/buy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          packageId: selectedBundle.id, 
          price: selectedBundle.price, 
          credits: selectedBundle.credits,
          paymentMethod,
          cardDetails: paymentMethod === 'new_card' ? { cardNumber, cardHolder, cardExpiry } : null
        })
      });
      const data = await res.json();
      if (data.status === 'success') {
        onUpdateWallet();
        setPurchaseSuccess(selectedBundle.credits);
        
        // Reset states
        setSelectedBundle(null);
        setCardNumber('');
        setCardHolder('');
        setCardExpiry('');
        setCardCVV('');
        
        setTimeout(() => {
          setPurchaseSuccess(null);
        }, 3000);
      }
    } catch (e) {
      console.error("Error making purchase", e);
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-6">
      
      {/* Title */}
      <div>
        <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-1.5">
          <Sparkles className="w-5 h-5 text-emerald-500 animate-pulse" />
          Omni Wallet
        </h2>
        <p className="text-xs text-slate-500 mt-1">Manage your credit balances and exclusive premium tier memberships.</p>
      </div>

      {/* Credit Card Mock (Glassmorphic Luxury Design) */}
      <div className="relative w-full h-48 rounded-[28px] overflow-hidden shadow-2xl p-6 flex flex-col justify-between text-white border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900">
        
        {/* Glowing aura inside card */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Top Info */}
        <div className="flex justify-between items-start z-10">
          <div>
            <span className="text-[9px] font-black tracking-widest text-emerald-400 uppercase">Premium Member</span>
            <h3 className="text-sm font-bold tracking-tight text-white mt-0.5">{wallet.cardType}</h3>
          </div>
          <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse fill-current" />
        </div>

        {/* Chip & Number */}
        <div className="z-10">
          <div className="w-9 h-7 bg-amber-400/80 rounded-md border border-amber-300 shadow-sm mb-3"></div>
          <div className="text-base font-black tracking-widest font-mono text-slate-200">
            {wallet.cardNumber}
          </div>
        </div>

        {/* Card Holder & Expiry */}
        <div className="flex justify-between items-end z-10">
          <div className="text-left">
            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Card Holder</span>
            <p className="text-[10px] font-black tracking-wide uppercase text-slate-100">{wallet.cardHolder}</p>
          </div>
          <div className="text-right">
            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Expires</span>
            <p className="text-[10px] font-black tracking-wide text-slate-100">{wallet.expiryDate}</p>
          </div>
        </div>
      </div>

      {/* Balance Panel */}
      <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm flex items-center justify-between">
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Current Balance</span>
          <h2 className="text-2xl font-black text-slate-800 mt-1 tracking-tight">
            {wallet.balance.toLocaleString()} <span className="text-emerald-500 text-sm font-semibold">OmniCredits</span>
          </h2>
        </div>
        
        <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-full border border-emerald-100 shadow-inner">
          <CreditCard className="w-5 h-5" />
        </div>
      </div>

      {/* Success Notification Alert */}
      {purchaseSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 animate-fade-in">
          <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
          <div>
            <h4 className="text-xs font-bold text-emerald-800">Top-Up Successful!</h4>
            <p className="text-[11px] text-emerald-600 mt-0.5">Added {purchaseSuccess} OmniCredits to your balances instantly.</p>
          </div>
        </div>
      )}

      {/* Tiers Pricing Grid */}
      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest pl-1">Buy OmniCredits</h3>
        <div className="grid grid-cols-1 gap-3">
          {bundles.map((bundle) => (
            <div 
              key={bundle.id}
              className={`bg-white border rounded-3xl p-4 flex items-center justify-between transition-all duration-200 hover:shadow-md relative ${
                bundle.popular ? 'border-emerald-500 shadow-sm shadow-emerald-500/5' : 'border-slate-100'
              }`}
            >
              {bundle.popular && (
                <span className="absolute -top-2.5 right-4 bg-emerald-500 text-white font-black text-[8px] px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                  Most Popular
                </span>
              )}

              <div className="text-left">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{bundle.title}</span>
                <h4 className="text-sm font-black text-slate-800 mt-0.5">+{bundle.credits} Credits</h4>
                <p className="text-[11px] text-slate-400 font-light mt-0.5">Use for Super Likes & Premium Lounge Gifts</p>
              </div>

              <button 
                onClick={() => setSelectedBundle(bundle)}
                className="bg-slate-800 hover:bg-slate-900 active:scale-95 text-white text-xs font-black py-2.5 px-4 rounded-2xl flex items-center gap-1.5 transition-all shadow-sm"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                <span>${bundle.price}</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Checkout Modal */}
      {selectedBundle && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex flex-col justify-center items-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-800">Premium Checkout</h3>
                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">{selectedBundle.title} Top-Up</p>
              </div>
              <button 
                onClick={() => { if (!isProcessing) setSelectedBundle(null); }}
                disabled={isProcessing}
                className="p-1.5 bg-slate-100 text-slate-500 rounded-full hover:bg-slate-200 transition-all active:scale-90"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 flex flex-col gap-4">
              
              {/* Order Summary Summary */}
              <div className="bg-slate-50 border border-slate-150 rounded-2xl p-3 flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-slate-800">+{selectedBundle.credits} OmniCredits</span>
                  <p className="text-[10px] text-slate-400 font-light mt-0.5">Instant delivery to wallet</p>
                </div>
                <span className="text-sm font-black text-emerald-500">${selectedBundle.price}</span>
              </div>

              {/* Payment Methods Selector */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Select Dummy Method</span>
                
                {/* Method 1: Saved card */}
                <label className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethod === 'saved_card' ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-100 hover:bg-slate-50/50'
                }`}>
                  <div className="flex items-center gap-2.5">
                    <input 
                      type="radio" 
                      name="payment_method" 
                      value="saved_card"
                      checked={paymentMethod === 'saved_card'}
                      onChange={() => setPaymentMethod('saved_card')}
                      className="text-emerald-500 focus:ring-emerald-500"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-800 flex items-center gap-1">
                        Saved OMNI Black Card
                        <ShieldCheck className="w-3 h-3 text-emerald-500 fill-white" />
                      </p>
                      <span className="text-[9px] text-slate-400 font-mono">•••• 8888</span>
                    </div>
                  </div>
                  <CreditCard className="w-4 h-4 text-slate-400" />
                </label>

                {/* Method 2: Custom card */}
                <label className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethod === 'new_card' ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-100 hover:bg-slate-50/50'
                }`}>
                  <div className="flex items-center gap-2.5">
                    <input 
                      type="radio" 
                      name="payment_method" 
                      value="new_card"
                      checked={paymentMethod === 'new_card'}
                      onChange={() => setPaymentMethod('new_card')}
                      className="text-emerald-500 focus:ring-emerald-500"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-800">Add Dummy Card</p>
                      <span className="text-[9px] text-slate-400 font-light">Pay via mock Mastercard or Visa</span>
                    </div>
                  </div>
                  <Plus className="w-4 h-4 text-slate-400" />
                </label>

                {/* Method 3: Bank transfer */}
                <label className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethod === 'bank_transfer' ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-100 hover:bg-slate-50/50'
                }`}>
                  <div className="flex items-center gap-2.5">
                    <input 
                      type="radio" 
                      name="payment_method" 
                      value="bank_transfer"
                      checked={paymentMethod === 'bank_transfer'}
                      onChange={() => setPaymentMethod('bank_transfer')}
                      className="text-emerald-500 focus:ring-emerald-500"
                    />
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-800 flex items-center gap-1">
                        Mock Bank Transfer
                      </p>
                      <span className="text-[9px] text-slate-400 font-light">Link mock checking account</span>
                    </div>
                  </div>
                  <Landmark className="w-4 h-4 text-slate-400" />
                </label>
              </div>

              {/* Custom Card Entry Forms */}
              {paymentMethod === 'new_card' && (
                <div className="border-t border-slate-100 pt-3 flex flex-col gap-2.5 animate-in slide-in-from-top-2 duration-150">
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-slate-400 font-bold uppercase">Card Number</label>
                    <input 
                      type="text" 
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      placeholder="4111 2222 3333 4444"
                      className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl py-2 px-3 focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-slate-400 font-bold uppercase">Cardholder Name</label>
                    <input 
                      type="text" 
                      value={cardHolder}
                      onChange={(e) => { setCardHolder(e.target.value); setCardError(''); }}
                      placeholder="Jane Doe"
                      className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl py-2 px-3 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] text-slate-400 font-bold uppercase">Expiry</label>
                      <input 
                        type="text" 
                        value={cardExpiry}
                        onChange={handleExpiryChange}
                        placeholder="MM/YY"
                        className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl py-2 px-3 focus:outline-none focus:border-emerald-500 font-mono"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] text-slate-400 font-bold uppercase">CVV</label>
                      <input 
                        type="password" 
                        value={cardCVV}
                        onChange={handleCVVChange}
                        placeholder="•••"
                        className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl py-2 px-3 focus:outline-none focus:border-emerald-500 font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Error messages */}
              {cardError && (
                <div className="text-rose-500 text-[10px] font-bold tracking-wide mt-1 pl-1">
                  * {cardError}
                </div>
              )}

              {/* Processing Loader */}
              {isProcessing && (
                <div className="flex flex-col items-center gap-2 py-3 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-emerald-500"></div>
                  <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest animate-pulse">
                    {processingStatus}
                  </span>
                </div>
              )}

              {/* Action checkout buttons */}
              {!isProcessing && (
                <button 
                  onClick={handleBuyCredits}
                  className="w-full bg-slate-800 hover:bg-slate-900 active:scale-95 text-white text-xs font-black py-3.5 rounded-full shadow-lg transition-all tracking-wider uppercase"
                >
                  Confirm and Authorize Payment
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Transaction Log */}
      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest pl-1 flex items-center gap-1">
          <Receipt className="w-3.5 h-3.5" />
          Transaction History
        </h3>
        
        <div className="bg-white border border-slate-100 rounded-3xl shadow-sm divide-y divide-slate-100 overflow-hidden">
          {wallet.transactions.map((tx) => (
            <div key={tx.id} className="flex justify-between items-center p-4">
              <div className="text-left">
                <h4 className="text-xs font-bold text-slate-800 leading-tight">{tx.description}</h4>
                <span className="text-[9px] text-slate-400 font-medium mt-1 inline-block">{tx.date}</span>
              </div>
              <span className={`text-xs font-black ${
                tx.type === 'deposit' ? 'text-emerald-500' : 'text-slate-600'
              }`}>
                {tx.type === 'deposit' ? '+' : ''}{tx.amount.toLocaleString()} OC
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default WalletTab;
