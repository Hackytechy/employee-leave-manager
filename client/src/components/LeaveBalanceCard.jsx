const TOTALS = { casual: 12, sick: 10, earned: 15 };
const LABELS = { casual: 'Casual', sick: 'Sick', earned: 'Earned' };

export default function LeaveBalanceCard({ leaveType, remaining, delay = 0 }) {
  const total = TOTALS[leaveType];
  const used = Math.max(total - remaining, 0);
  const percentUsed = Math.min((used / total) * 100, 100);

  return (
    <div className="glass balance-card animate-in" style={{ animationDelay: `${delay}ms` }}>
      <div className="balance-card-header">
        <span className="balance-card-type">{LABELS[leaveType]} leave</span>
        <span className="balance-card-count">
          {remaining} <span>/ {total} left</span>
        </span>
      </div>
      <div className="balance-bar-track">
        <div className="balance-bar-fill" style={{ width: `${percentUsed}%` }} />
      </div>
      <span className="muted">{used} day(s) used this year</span>
    </div>
  );
}
