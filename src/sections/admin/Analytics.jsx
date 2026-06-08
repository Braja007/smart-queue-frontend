import { useState, useEffect, useRef } from 'react';
import api from '../../api/axios';
import Loader from '../../components/Loader';

export default function Analytics() {
  // Use local date (not UTC) so IST/other timezones don't roll to the wrong day
  const todayLocal = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  };
  const [date, setDate] = useState(todayLocal);
  const [range, setRange] = useState('7');
  const [data, setData] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const chartRef = useRef(null);
  const officeChartRef = useRef(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fire all requests; use .catch so one failing doesn't kill the rest
      const [daily, wait, crowded, peak, comp] = await Promise.all([
        api.get(`/analytics/daily?date=${date}`).catch(e => ({ data: { success: false } })),
        api.get(`/analytics/wait-time?date=${date}`).catch(e => ({ data: { success: false } })),
        api.get(`/analytics/most-crowded?date=${date}`).catch(e => ({ data: { success: false } })),
        api.get(`/analytics/peak-hours?date=${date}`).catch(e => ({ data: { success: false } })),
        api.get(`/analytics/office-comparison?days=${range}`).catch(e => ({ data: { success: false } })),
      ]);

      const result = {
        daily: daily.data?.success ? daily.data.data : null,
        wait: wait.data?.success ? wait.data.data : null,
        crowded: crowded.data?.success ? crowded.data.data : null,
        peak: peak.data?.success ? peak.data.data : null,
        comp: comp.data?.success ? comp.data.data : null,
      };
      
      console.log('CROWDED DATA:', crowded);

      // Check if everything came back empty
      const allNull = Object.values(result).every(v => v == null);
      if (allNull) setError('No analytics data returned. The backend may be unreachable or returned errors.');

      setData(result);
    } catch (err) {
      console.error('Analytics fetch error:', err);
      setError('Failed to load analytics. Check your connection and try again.');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [date, range]);

  useEffect(() => {
    if (!data.peak || !chartRef.current) return;
    const dist = {};
    (data.peak.hourlyBreakdown || []).forEach(item => {
      dist[item.hour] = item.tokenCount;
    });
    drawHourlyChart(chartRef.current, dist);
  }, [data.peak]);

  useEffect(() => {
    if (!data.comp || !officeChartRef.current) return;
    drawOfficeChart(officeChartRef.current, data.comp.offices || []);
  }, [data.comp]);

  const summary = data.daily?.totals || {};
  
  const waitServices = data.wait?.services || [];
  const avgWait = waitServices.length > 0 
    ? waitServices.reduce((acc, s) => acc + (s.avgProcessingTime || 0), 0) / waitServices.length 
    : null;
    
  const formattedAvgWait = avgWait != null 
    ? (avgWait < 1 ? `${Math.round(avgWait * 60)}s` : `${Math.round(avgWait)}m`)
    : '—';
    
  const peakHour = data.peak?.busiestHour?.hour ?? null;
  const busiest = data.crowded?.mostCrowded?.serviceName || null;
  const totalCompleted = summary.completed ?? 0;
  const totalMissed = summary.missed ?? 0;
  const totalWaiting = summary.waiting ?? 0;
  const totalAll = totalCompleted + totalMissed + totalWaiting;
  const missRate = (totalCompleted + totalMissed) > 0
    ? Math.round((totalMissed / (totalCompleted + totalMissed)) * 100)
    : 0;

  return (
    <div>
      {/* Controls */}
      <div className="analytics-controls mb-4">
        <input type="date" className="form-select" value={date} onChange={e => setDate(e.target.value)} />
        <select className="form-select" value={range} onChange={e => setRange(e.target.value)}>
          <option value="1">Today</option>
          <option value="7">7 days</option>
          <option value="30">30 days</option>
        </select>
      </div>

      {loading ? <Loader /> : error ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <p className="text-danger" style={{ fontSize: '1rem', marginBottom: '12px' }}>⚠ {error}</p>
          <button className="btn btn-primary btn-sm" onClick={load}>Retry</button>
        </div>
      ) : (
        <>
          {/* KPI Row */}
          <div className="stats-row mb-4">
            {[
              { label: 'Avg. Process', value: formattedAvgWait },
              { label: 'Peak Hour', value: peakHour != null ? `${peakHour}:00` : '—' },
              { label: 'Busiest Office', value: busiest || '—' },
              { label: 'Miss Rate', value: `${missRate}%`, cls: missRate > 25 ? 'text-danger' : 'text-success' },
            ].map(k => (
              <div key={k.label} className="stat-card">
                <p className="stat-label">{k.label}</p>
                <p className={`stat-value ${k.cls || ''}`}>{k.value}</p>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div className="analytics-grid mb-4">
            <div className="card-flush chart-container">
              <div className="chart-header">
                <p className="section-label">Hourly traffic</p>
                <span className="badge badge-muted">Distribution</span>
              </div>
              <svg ref={chartRef} className="svg-chart" viewBox="0 0 500 200" />
            </div>
            <div className="card-flush chart-container">
              <div className="chart-header">
                <p className="section-label">Volume by office</p>
                <span className="badge badge-muted">Comparison ({range}d)</span>
              </div>
              <svg ref={officeChartRef} className="svg-chart" viewBox="0 0 500 200" />
            </div>
          </div>

          {/* Office Comparison Table */}
          {data.comp?.offices?.length > 0 && (
            <div className="card-flush mb-4">
              <div className="card-flush-header"><p className="section-label">Office comparison</p></div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Office</th><th>Total Tickets</th><th>Completed</th><th>Missed</th></tr></thead>
                  <tbody>
                    {data.comp.offices.map(c => (
                      <tr key={c.serviceName}>
                        <td className="font-bold">{c.serviceName}</td>
                        <td>{c.totalBooked}</td>
                        <td className="text-success">{c.totalCompleted ?? '—'}</td>
                        <td className="text-danger">{c.totalMissed ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Insights */}
          <div className="card">
            <p className="section-label mb-3">Insights</p>
            {totalAll === 0 ? (
              <p className="text-muted">No activity recorded for {date}. Try selecting a different date.</p>
            ) : (
              <div className="insights">
                <p><strong>Summary for {date}</strong> — {totalAll} total bookings ({totalCompleted} completed, {totalWaiting} waiting, {totalMissed} missed).</p>
                <p>Average processing time: <strong>{formattedAvgWait}</strong>.</p>
                {missRate > 25
                  ? <p className="insight-warn">⚠ High miss rate ({missRate}%). Consider improving student notifications.</p>
                  : <p className="insight-ok">✓ Miss rate at {missRate}% — good attendance.</p>
                }
                {(summary.waiting || 0) > 5 && (
                  <p className="insight-warn">⚠ Bottleneck detected — {summary.waiting} students waiting. Consider adding staff.</p>
                )}
              </div>
            )}
          </div>
          {/* Debug data for crowded API output */}
          <pre style={{fontSize:'10px', color:'var(--text-3)', marginTop:'20px'}}>
            DEBUG crowded: {JSON.stringify(data.crowded)}
          </pre>
        </>
      )}
    </div>
  );
}

// ── SVG helpers ──────────────────────────────────────────────────
const NS = 'http://www.w3.org/2000/svg';
function svgEl(tag, attrs) {
  const el = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
}

function drawHourlyChart(svg, dist) {
  svg.innerHTML = '';
  const hours = [8,9,10,11,12,13,14,15,16,17,18];
  const counts = hours.map(h => dist[h] || 0);
  const max = Math.max(...counts, 1);
  const W=480, H=180, PL=30, PB=24, gW=W-PL, gH=H-PB, bW=(gW/hours.length)-6;

  for (let i=0; i<=4; i++) {
    const y = H-PB-(gH/4)*i;
    svg.appendChild(svgEl('line', {x1:PL,y1:y,x2:W,y2:y,class:'chart-grid'}));
    const t = svgEl('text', {x:PL-4,y:y+4,class:'chart-text','text-anchor':'end'}); t.textContent=Math.round((max/4)*i); svg.appendChild(t);
  }
  hours.forEach((h,idx) => {
    const c = dist[h]||0, bH=(c/max)*gH, x=PL+idx*(bW+6)+3, y=H-PB-bH;
    const r = svgEl('rect', {x,y,width:Math.max(bW,0),height:Math.max(bH,0),rx:3,class:`chart-bar${c===Math.max(...counts)&&c>0?' highlight':''}`});
    const tt = svgEl('title',{}); tt.textContent=`${h}:00 — ${c} tokens`; r.appendChild(tt);
    svg.appendChild(r);
    const t = svgEl('text', {x:x+bW/2,y:H-6,class:'chart-text','text-anchor':'middle'}); t.textContent=`${h}h`; svg.appendChild(t);
  });
  svg.appendChild(svgEl('line', {x1:PL,y1:H-PB,x2:W,y2:H-PB,class:'chart-axis'}));
}

function drawOfficeChart(svg, comparison) {
  svg.innerHTML = '';
  if (!comparison.length) { const t=svgEl('text',{x:240,y:100,class:'chart-text','text-anchor':'middle'}); t.textContent='No data'; svg.appendChild(t); return; }
  const max=Math.max(...comparison.map(c=>c.totalBooked || 0),1);
  const W=480,H=180,PL=90,PB=24,PT=10,gW=W-PL,gH=H-PB-PT,bH=(gH/comparison.length)-8;
  for (let i=0;i<=4;i++) {
    const x=PL+(gW/4)*i;
    svg.appendChild(svgEl('line',{x1:x,y1:PT,x2:x,y2:H-PB,class:'chart-grid'}));
    const t=svgEl('text',{x,y:H-6,class:'chart-text','text-anchor':'middle'}); t.textContent=Math.round((max/4)*i); svg.appendChild(t);
  }
  comparison.forEach((item,idx) => {
    const w=((item.totalBooked || 0)/max)*gW, y=PT+idx*(bH+8)+4;
    const r=svgEl('rect',{x:PL,y,width:Math.max(w,0),height:Math.max(bH,0),rx:3,class:'chart-bar office-bar'});
    const tt=svgEl('title',{}); tt.textContent=`${item.serviceName}: ${item.totalBooked || 0} tickets`; r.appendChild(tt);
    svg.appendChild(r);
    let label=item.serviceName; if(label.length>12) label=label.slice(0,11)+'…';
    const t=svgEl('text',{x:PL-6,y:y+bH/2+4,class:'chart-text','text-anchor':'end'}); t.textContent=label; svg.appendChild(t);
  });
  svg.appendChild(svgEl('line',{x1:PL,y1:PT,x2:PL,y2:H-PB,class:'chart-axis'}));
}
