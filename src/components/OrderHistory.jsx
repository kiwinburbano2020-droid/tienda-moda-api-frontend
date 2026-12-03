import { useState } from 'react';
import { Alert, Button, Card, Form, Modal, Table } from 'react-bootstrap';

const money = value => value == null || !Number.isFinite(Number(value)) ? 'No disponible' : Number(value).toLocaleString('es-CO', {style:'currency', currency:'COP', maximumFractionDigits:0});
const itemsOf = order => Array.isArray(order.items) ? order.items : [];
const nameOf = item => item.product?.name || item.name || item.productName || (typeof item.product === 'string' ? item.product : 'Producto sin nombre');
const dateOf = order => { const d = new Date(order.createdAt || order.date || ''); return Number.isNaN(d.getTime()) ? null : d; };
const dateKey = order => { const d = dateOf(order); return d ? `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}` : ''; };
const dateLabel = order => dateOf(order)?.toLocaleString('es-CO') || 'Sin fecha';
const priceOf = item => item.price ?? item.unitPrice ?? null;
const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

export default function OrderHistory({ orders, refresh, loading, error }) {
  const [query, setQuery] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sort, setSort] = useState('desc');
  const [selected, setSelected] = useState(null);
  const invalid = from && to && from > to;
  const filtered = orders.filter(o => !invalid && (!from || dateKey(o) && dateKey(o)>=from) && (!to || dateKey(o) && dateKey(o)<=to) && normalize([o._id,...itemsOf(o).map(nameOf)].join(' ')).includes(normalize(query.trim()))).sort((a,b) => {const x=dateOf(a), y=dateOf(b); if(!x) return y?1:0; if(!y)return -1; return (sort==='desc'?-1:1)*(x-y);});
  const download = order => {
    const lines = ['TIENDA MODA — Resumen de pedido (no es factura fiscal)', `Pedido: ${order._id}`, `Fecha: ${dateLabel(order)}`, `Estado: ${order.status || 'No informado'}`, '', ...itemsOf(order).map(i=>`${nameOf(i)} | Cantidad: ${i.quantity ?? 'No disponible'} | Precio unitario: ${money(priceOf(i))}`), '', `Total: ${money(order.total)}`];
    const url = URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
    const a = document.createElement('a'); a.href=url; a.download=`pedido-${String(order._id).replace(/[^a-zA-Z0-9_-]/g,'')}.txt`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  return <Card className="surface-card p-4">
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3"><h5 className="serif-title fs-4 mb-0">Historial de Órdenes</h5><Button variant="outline-dark" onClick={refresh} disabled={loading}>{loading?'Actualizando...':'Actualizar historial'}</Button></div>
    {error && <Alert variant="danger">{error}</Alert>}
    <div className="row g-2 mb-4">{[['Pedidos',orders.length],['Unidades registradas',orders.reduce((s,o)=>s+itemsOf(o).reduce((n,i)=>n+(Number(i.quantity)||0),0),0)],['Total de pedidos',money(orders.reduce((s,o)=>s+(Number(o.total)||0),0))]].map(([label,value])=><div className="col-md-4" key={label}><div className="border p-3 h-100"><small className="text-secondary">{label}</small><div className="fs-5 fw-bold">{value}</div></div></div>)}</div>
    <div className="row g-2 mb-3"><Form.Group className="col-md-5"><Form.Label>Buscar pedido</Form.Label><Form.Control value={query} onChange={e=>setQuery(e.target.value)} placeholder="ID o producto"/></Form.Group><Form.Group className="col-md"><Form.Label>Desde</Form.Label><Form.Control type="date" value={from} onChange={e=>setFrom(e.target.value)}/></Form.Group><Form.Group className="col-md"><Form.Label>Hasta</Form.Label><Form.Control type="date" value={to} onChange={e=>setTo(e.target.value)}/></Form.Group><Form.Group className="col-md"><Form.Label>Ordenar</Form.Label><Form.Select value={sort} onChange={e=>setSort(e.target.value)}><option value="desc">Más recientes</option><option value="asc">Más antiguos</option></Form.Select></Form.Group></div>
    <div className="d-flex justify-content-between align-items-center mb-2"><small>{filtered.length} de {orders.length} pedidos</small><Button size="sm" variant="outline-secondary" onClick={()=>{setQuery('');setFrom('');setTo('');setSort('desc');}}>Limpiar filtros</Button></div>
    {invalid && <Alert variant="warning">La fecha inicial debe ser anterior o igual a la final.</Alert>}
    {loading && !orders.length ? <p role="status">Cargando pedidos...</p> : !filtered.length ? <p className="text-secondary">{error?'No se pudo consultar el historial.':orders.length?'No hay coincidencias.':'Aún no has realizado órdenes.'}</p> : <Table hover responsive className="align-middle"><thead><tr><th>ID Orden</th><th>Fecha</th><th>Estado</th><th>Total</th><th>Acción</th></tr></thead><tbody>{filtered.map(o=><tr key={o._id}><td className="text-break">{o._id}</td><td>{dateLabel(o)}</td><td className="text-capitalize">{o.status || 'No informado'}</td><td>{money(o.total)}</td><td><Button size="sm" variant="outline-dark" onClick={()=>setSelected(o)}>Ver compra</Button></td></tr>)}</tbody></Table>}
    <Modal show={!!selected} onHide={()=>setSelected(null)} size="lg" centered><Modal.Header closeButton><Modal.Title>Detalle de compra</Modal.Title></Modal.Header>{selected && <><Modal.Body><p className="text-break">Pedido: {selected._id}</p><p>{dateLabel(selected)} · {selected.status || 'No informado'}</p>{itemsOf(selected).length ? <Table responsive><thead><tr><th>Producto</th><th>Cantidad</th><th>Precio unitario</th></tr></thead><tbody>{itemsOf(selected).map((i,k)=><tr key={k}><td>{nameOf(i)}</td><td>{i.quantity ?? 'No disponible'}</td><td>{money(priceOf(i))}</td></tr>)}</tbody></Table>:<p>La API no devolvió los artículos de este pedido.</p>}<strong>Total: {money(selected.total)}</strong></Modal.Body><Modal.Footer><Button variant="outline-dark" onClick={()=>download(selected)}>Descargar resumen TXT</Button><Button variant="secondary" onClick={()=>setSelected(null)}>Cerrar</Button></Modal.Footer></>}</Modal>
  </Card>;
}
