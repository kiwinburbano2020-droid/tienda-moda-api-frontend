import { Card, Row, Col, Button, Table, Badge, ProgressBar, Spinner } from 'react-bootstrap';

const money = (n) => n.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const stockOf = (p) => Math.max(0, Number(p.stock) || 0);

export default function InventorySummary({ products, loading, failed, onRefresh }) {
  const total = products.length;
  const available = products.filter(p => stockOf(p) > 0).length;
  const low = products.filter(p => stockOf(p) > 0 && stockOf(p) <= 5).length;
  const units = products.reduce((sum, p) => sum + stockOf(p), 0);
  const value = products.reduce((sum, p) => sum + stockOf(p) * (Number(p.price) || 0), 0);
  const categories = products.reduce((map, p) => {
    const key = String(p.category || 'Sin categoría').trim().toLowerCase();
    map.set(key, (map.get(key) || 0) + 1);
    return map;
  }, new Map());
  const alerts = products.filter(p => stockOf(p) <= 5).sort((a,b) => stockOf(a) - stockOf(b));
  const metrics = [['Total de productos', total], ['Unidades en inventario', units], ['Productos disponibles', available], ['Productos agotados', total - available], ['Stock bajo (1–5)', low], ['Valor del inventario', money(value)]];
  return (
    <section className="mb-4" aria-label="Resumen de inventario">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <h3 className="serif-title fs-4 mb-0">Resumen de inventario</h3>
        <Button variant="outline-dark" size="sm" disabled={loading} onClick={onRefresh}>Actualizar datos</Button>
      </div>
      {loading ? <div className="py-3 text-center" role="status"><Spinner size="sm" /> Cargando indicadores...</div> : failed ? <p className="text-danger">No se pudieron actualizar los indicadores. Intenta nuevamente.</p> : <>
        <Row className="g-3 mb-3">
          {metrics.map(([label, val]) => <Col xs={6} lg={4} key={label}><Card className="surface-card p-3 h-100"><div className="small text-secondary">{label}</div><div className="fs-4 fw-semibold text-break">{val}</div></Card></Col>)}
        </Row>
        <Row className="g-3">
          <Col lg={5}><Card className="surface-card p-3 h-100"><h4 className="serif-title fs-5">Distribución por categorías</h4>
            {total === 0 ? <p className="text-secondary mb-0">No hay productos registrados.</p> : Array.from(categories).sort(([a],[b]) => a.localeCompare(b)).map(([name,count]) => <div key={name} className="mb-3"><div className="d-flex justify-content-between small mb-1"><span className="text-capitalize">{name}</span><span>{count} / {total}</span></div><ProgressBar variant="dark" now={100 * count / total} aria-label={name} /></div>)}
          </Card></Col>
          <Col lg={7}><Card className="surface-card p-3 h-100"><h4 className="serif-title fs-5">Alertas de inventario</h4>
            {alerts.length === 0 ? <p className="text-secondary mb-0">{total ? 'No hay productos con stock bajo o agotados.' : 'No hay productos registrados.'}</p> : <Table responsive size="sm" className="mb-0 align-middle"><thead><tr><th>Producto</th><th>Unidades</th><th>Estado</th></tr></thead><tbody>{alerts.map(p => <tr key={p._id}><td>{p.name}</td><td>{stockOf(p)}</td><td><Badge bg={stockOf(p) === 0 ? 'danger' : 'warning'} text={stockOf(p) === 0 ? undefined : 'dark'}>{stockOf(p) === 0 ? 'Agotado' : 'Stock bajo'}</Badge></td></tr>)}</tbody></Table>}
          </Card></Col>
        </Row>
        <p className="small text-secondary mt-2 mb-0">Valor estimado al precio de venta; no representa ingresos. Indicadores calculados sobre los productos devueltos por la API.</p>
      </>}
    </section>
  );
}
