import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, CreditCard, ShieldCheck, Smartphone, Wallet } from 'lucide-react';
import { FlowStepper } from '../components/FlowStepper';
import { SlideToPay } from '../components/SlideToPay';
import { TopBar } from '../components/TopBar';
import { formatRupees, swarmBill } from '../logic/pricing';
import { getCartTotals, useSwarmStore } from '../store/useSwarmStore';

export const PayScreen: React.FC = () => {
  const navigate = useNavigate();
  const { swarm, cart, student, placeOrder, userHasJoined } = useSwarmStore();
  const [method, setMethod] = useState<'upi' | 'card' | 'cash'>('upi');
  const [useSwarmCash, setUseSwarmCash] = useState(true);
  const [processing, setProcessing] = useState(false);

  const { foodSubtotal } = getCartTotals(cart);
  const projectedJoined = userHasJoined ? swarm.joined : swarm.joined + 1;
  const bill = swarmBill(foodSubtotal, projectedJoined);
  const cashApplied = useSwarmCash ? Math.min(student.swarmCash, bill.total) : 0;
  const payableNow = Math.max(0, Math.round((bill.total - cashApplied) * 100) / 100);

  const handlePay = () => {
    if (foodSubtotal <= 0) {
      navigate('/cart');
      return;
    }
    setProcessing(true);
    const label =
      method === 'upi'
        ? 'UPI (GPay / PhonePe)'
        : method === 'card'
        ? 'HDFC Visa •••• 1906'
        : 'Swarm Cash Wallet';

    window.setTimeout(() => {
      const order = placeOrder(label, useSwarmCash);
      setProcessing(false);
      navigate(`/joined/${order.id}`, { replace: true });
    }, 1600);
  };

  return (
    <div className="min-h-screen flex flex-col pb-32">
      <TopBar
        title="Payment"
        subtitle={`${swarm.hostel} Swarm • ${formatRupees(payableNow)} to pay`}
        showBack
      />
      <FlowStepper currentStep={3} />

      <div className="p-4 space-y-4">
        <div
          className="rounded-2xl p-4 border flex items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--color-green-soft)',
                color: 'var(--color-green)',
              }}
            >
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold" style={{ color: 'var(--color-text)' }}>
                Use Swarm Cash (₹{student.swarmCash})
              </p>
              <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                Refunds &amp; referral rewards wallet
              </p>
            </div>
          </div>

          <input
            type="checkbox"
            checked={useSwarmCash}
            disabled={student.swarmCash <= 0}
            onChange={(e) => setUseSwarmCash(e.target.checked)}
            aria-label="Use Swarm Cash balance"
            className="w-5 h-5 accent-[#1BA672]"
          />
        </div>

        <div
          className="rounded-2xl p-4 border space-y-3"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
              MAKE PAYMENT WITH
            </span>
            <span className="text-xs font-bold" style={{ color: 'var(--color-primary)' }}>
              Instant Refund Enabled
            </span>
          </div>

          {[
            {
              id: 'upi' as const,
              title: 'UPI Payment',
              subtitle: 'GPay, PhonePe, Paytm • Zero fee',
              icon: Smartphone,
            },
            {
              id: 'card' as const,
              title: 'Credit / Debit card',
              subtitle: 'Praveen N • •••• 2356 / 1906',
              icon: CreditCard,
            },
            {
              id: 'cash' as const,
              title: 'Campus Pay / Swarm Wallet',
              subtitle: 'Prepaid student batch',
              icon: Wallet,
            },
          ].map((opt) => {
            const Icon = opt.icon;
            const selected = method === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMethod(opt.id)}
                className="w-full rounded-xl p-3.5 border flex items-center justify-between gap-3 text-left transition-colors min-h-[56px]"
                style={{
                  backgroundColor: selected ? 'var(--color-primary-soft)' : 'var(--color-surface-muted)',
                  borderColor: selected ? 'var(--color-primary)' : 'var(--color-border)',
                }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0"
                    style={{
                      borderColor: selected ? 'var(--color-primary)' : 'var(--color-text-muted)',
                    }}
                  >
                    {selected && (
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: 'var(--color-primary)' }}
                      />
                    )}
                  </span>
                  <Icon className="w-4 h-4 shrink-0" style={{ color: 'var(--color-text)' }} />
                  <div>
                    <p className="text-sm font-bold" style={{ color: 'var(--color-text)' }}>
                      {opt.title}
                    </p>
                    <p className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>
                      {opt.subtitle}
                    </p>
                  </div>
                </div>
                {selected && <CheckCircle2 className="w-4 h-4 text-[#FC8019] shrink-0" />}
              </button>
            );
          })}
        </div>

        <div
          className="rounded-2xl p-4 border space-y-2 text-xs tabular-nums"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex justify-between">
            <span style={{ color: 'var(--color-text-secondary)' }}>Swarm Bill Total</span>
            <span className="font-bold">{formatRupees(bill.total)}</span>
          </div>
          {cashApplied > 0 && (
            <div className="flex justify-between" style={{ color: 'var(--color-green)' }}>
              <span>Swarm Cash Applied</span>
              <span className="font-bold">-{formatRupees(cashApplied)}</span>
            </div>
          )}
          <div className="swiggy-dotted-divider my-1" />
          <div className="flex justify-between text-sm font-extrabold">
            <span>Payable Now</span>
            <span style={{ color: 'var(--color-primary)' }}>{formatRupees(payableNow)}</span>
          </div>
        </div>

        <p className="text-[11px] flex items-center justify-center gap-1.5" style={{ color: 'var(--color-text-secondary)' }}>
          <ShieldCheck className="w-3.5 h-3.5 text-[#1BA672]" />
          Mock demo payment — no real money charged.
        </p>
      </div>

      {/* Swiggy Slide-to-Pay sticky bar */}
      <div
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] p-4 border-t z-20"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <SlideToPay
          label={`Slide to Pay ${formatRupees(payableNow)}`}
          processing={processing}
          onConfirm={handlePay}
        />
      </div>
    </div>
  );
};
