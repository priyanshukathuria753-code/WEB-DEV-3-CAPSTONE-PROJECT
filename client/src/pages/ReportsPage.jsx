import { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';

const ReportsPage = () => {
  const [revenueData, setRevenueData] = useState({
    summary: { grandTotalRevenue: 0, totalCompletedBookings: 0 },
    report: [],
  });
  const [occupancyReport, setOccupancyReport] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError('');
      const [revRes, occRes] = await Promise.all([
        apiFetch('/api/reports/revenue'),
        apiFetch('/api/reports/occupancy'),
      ]);
      setRevenueData(revRes);
      setOccupancyReport(occRes.report);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const totalSlots = occupancyReport.reduce((sum, l) => sum + l.totalSlots, 0);
  const totalOccupied = occupancyReport.reduce(
    (sum, l) => sum + l.occupiedSlots,
    0
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Occupancy &amp; Revenue Reports</h1>
          <p className="page-subtitle">
            Powered by MongoDB Aggregation Pipelines ($match, $group, $lookup, $project).
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline"
          onClick={fetchReports}
          disabled={loading}
        >
          Refresh Reports
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card empty-state">Loading aggregation reports...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Summary KPIs */}
          <div className="grid-4">
            <div className="kpi-card">
              <div className="kpi-label">Total Revenue</div>
              <div className="kpi-value" style={{ color: 'var(--success)' }}>
                ₹{revenueData.summary.grandTotalRevenue}
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Completed Bookings</div>
              <div className="kpi-value">
                {revenueData.summary.totalCompletedBookings}
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Total Managed Slots</div>
              <div className="kpi-value">{totalSlots}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Currently Occupied</div>
              <div className="kpi-value" style={{ color: 'var(--primary)' }}>
                {totalOccupied}
              </div>
            </div>
          </div>

          {/* Live Occupancy Table */}
          <div className="card">
            <h2 style={{ fontSize: '1.2rem', marginBottom: '14px' }}>
              Live Occupancy per Lot
            </h2>
            {occupancyReport.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>
                No lot occupancy data available yet.
              </p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Parking Lot</th>
                      <th>Hourly Rate</th>
                      <th>Occupied / Total</th>
                      <th>Available</th>
                      <th>Occupancy %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {occupancyReport.map((row) => (
                      <tr key={row.lotId}>
                        <td>
                          <strong>{row.lotName}</strong>
                          <div
                            style={{
                              fontSize: '0.8rem',
                              color: 'var(--text-muted)',
                            }}
                          >
                            {row.address}
                          </div>
                        </td>
                        <td>₹{row.hourlyRate}/hr</td>
                        <td>
                          {row.occupiedSlots} / {row.totalSlots}
                        </td>
                        <td>{row.availableSlots}</td>
                        <td style={{ minWidth: '150px' }}>
                          <strong>{row.occupancyPercent}%</strong>
                          <div className="progress-track">
                            <div
                              className="progress-fill"
                              style={{ width: `${row.occupancyPercent}%` }}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Revenue Table */}
          <div className="card">
            <h2 style={{ fontSize: '1.2rem', marginBottom: '14px' }}>
              Revenue per Lot
            </h2>
            {revenueData.report.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>
                No completed bookings yet to calculate revenue.
              </p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Parking Lot</th>
                      <th>Hourly Rate</th>
                      <th>Completed Bookings</th>
                      <th>Average Fee</th>
                      <th>Total Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {revenueData.report.map((row) => (
                      <tr key={row.lotId}>
                        <td>
                          <strong>{row.lotName}</strong>
                          <div
                            style={{
                              fontSize: '0.8rem',
                              color: 'var(--text-muted)',
                            }}
                          >
                            {row.address}
                          </div>
                        </td>
                        <td>₹{row.hourlyRate}/hr</td>
                        <td>{row.completedBookings}</td>
                        <td>₹{row.averageFee}</td>
                        <td>
                          <strong style={{ color: 'var(--success)' }}>
                            ₹{row.totalRevenue}
                          </strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
