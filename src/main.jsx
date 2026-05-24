import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Plus, Trash2, Package, ShoppingCart, TrendingUp, DollarSign, Home, Boxes, ReceiptText, Menu } from 'lucide-react';
import './styles.css';

const PRODUCTOS_INICIALES = [
  { id: 1, nombre: 'Mix Energético 250g', costo: 2500, precio: 4200, stock: 10, categoria: 'Mixes' },
  { id: 2, nombre: 'Granola Tradicional 500g', costo: 3200, precio: 5900, stock: 8, categoria: 'Granolas' },
  { id: 3, nombre: 'Avena Instantánea 500g', costo: 1200, precio: 2500, stock: 12, categoria: 'Cereales' },
];

const cargarDatos = (clave, valorInicial) => {
  try {
    const guardado = localStorage.getItem(clave);
    return guardado ? JSON.parse(guardado) : valorInicial;
  } catch {
    return valorInicial;
  }
};

function App() {
  const [seccion, setSeccion] = useState('inicio');
  const [productos, setProductos] = useState(() => cargarDatos('vitaler_productos', PRODUCTOS_INICIALES));
  const [ventas, setVentas] = useState(() => cargarDatos('vitaler_ventas', []));
  const [nuevoProducto, setNuevoProducto] = useState({ nombre: '', costo: '', precio: '', stock: '', categoria: '' });
  const [venta, setVenta] = useState({ productoId: '', cantidad: '' });

  useEffect(() => localStorage.setItem('vitaler_productos', JSON.stringify(productos)), [productos]);
  useEffect(() => localStorage.setItem('vitaler_ventas', JSON.stringify(ventas)), [ventas]);

  const formato = (n) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(Number(n || 0));

  const resumen = useMemo(() => {
    const totalVendido = ventas.reduce((acc, v) => acc + v.precio * v.cantidad, 0);
    const costoVendido = ventas.reduce((acc, v) => acc + v.costo * v.cantidad, 0);
    const ganancia = totalVendido - costoVendido;
    const margen = totalVendido > 0 ? (ganancia / totalVendido) * 100 : 0;
    const valorStock = productos.reduce((acc, p) => acc + Number(p.costo) * Number(p.stock), 0);
    const productosBajoStock = productos.filter((p) => p.stock <= 3).length;
    return { totalVendido, costoVendido, ganancia, margen, valorStock, productosBajoStock };
  }, [ventas, productos]);

  const agregarProducto = () => {
    if (!nuevoProducto.nombre || !nuevoProducto.costo || !nuevoProducto.precio) return;
    setProductos([...productos, {
      id: Date.now(),
      nombre: nuevoProducto.nombre,
      costo: Number(nuevoProducto.costo),
      precio: Number(nuevoProducto.precio),
      stock: Number(nuevoProducto.stock || 0),
      categoria: nuevoProducto.categoria || 'General',
    }]);
    setNuevoProducto({ nombre: '', costo: '', precio: '', stock: '', categoria: '' });
  };

  const eliminarProducto = (id) => setProductos(productos.filter((p) => p.id !== id));

  const registrarVenta = () => {
    const prod = productos.find((p) => String(p.id) === String(venta.productoId));
    const cantidad = Number(venta.cantidad);
    if (!prod || !cantidad || cantidad <= 0 || cantidad > prod.stock) return;
    setVentas([...ventas, { id: Date.now(), productoId: prod.id, nombre: prod.nombre, cantidad, costo: prod.costo, precio: prod.precio, fecha: new Date().toLocaleDateString('es-AR') }]);
    setProductos(productos.map((p) => (p.id === prod.id ? { ...p, stock: p.stock - cantidad } : p)));
    setVenta({ productoId: '', cantidad: '' });
  };

  const actualizarProducto = (id, campo, valor) => {
    setProductos(productos.map((p) => (p.id === id ? { ...p, [campo]: campo === 'nombre' || campo === 'categoria' ? valor : Number(valor) } : p)));
  };

  const reiniciarDatos = () => {
    if (!window.confirm('¿Seguro que querés borrar todos los productos y ventas guardadas?')) return;
    localStorage.removeItem('vitaler_productos');
    localStorage.removeItem('vitaler_ventas');
    setProductos(PRODUCTOS_INICIALES);
    setVentas([]);
  };

  return <div className="app"><div className="phone">
    <header className="topbar"><div className="toprow"><div><p className="kicker">Vitaler App</p><h1>Gestor de negocio</h1></div><div className="menu"><Menu /></div></div><div className="heroGrid"><div><span>Vendido</span><b>{formato(resumen.totalVendido)}</b></div><div><span>Ganancia</span><b>{formato(resumen.ganancia)}</b></div></div></header>
    <main className="content">
      {seccion === 'inicio' && <Inicio resumen={resumen} formato={formato} productos={productos} ventas={ventas} reiniciarDatos={reiniciarDatos} />}
      {seccion === 'productos' && <Productos productos={productos} nuevoProducto={nuevoProducto} setNuevoProducto={setNuevoProducto} agregarProducto={agregarProducto} actualizarProducto={actualizarProducto} eliminarProducto={eliminarProducto} formato={formato} />}
      {seccion === 'ventas' && <Ventas productos={productos} ventas={ventas} venta={venta} setVenta={setVenta} registrarVenta={registrarVenta} formato={formato} />}
    </main>
    <nav className="bottomNav"><NavButton activo={seccion === 'inicio'} onClick={() => setSeccion('inicio')} icon={<Home />} label="Inicio" /><NavButton activo={seccion === 'productos'} onClick={() => setSeccion('productos')} icon={<Boxes />} label="Productos" /><NavButton activo={seccion === 'ventas'} onClick={() => setSeccion('ventas')} icon={<ReceiptText />} label="Ventas" /></nav>
  </div></div>;
}

function Inicio({ resumen, formato, productos, ventas, reiniciarDatos }) {
  const bajoStock = productos.filter((p) => p.stock <= 3);
  return <div className="stack">
    <section className="metrics"><Metric icon={<TrendingUp />} titulo="Margen" valor={`${resumen.margen.toFixed(1)}%`} /><Metric icon={<Package />} titulo="Stock costo" valor={formato(resumen.valorStock)} /><Metric icon={<ShoppingCart />} titulo="Ventas" valor={ventas.length} /><Metric icon={<Boxes />} titulo="Bajo stock" valor={resumen.productosBajoStock} /></section>
    <Card><h2>Resumen rápido</h2><ResumenFila label="Total vendido" valor={formato(resumen.totalVendido)} /><ResumenFila label="Costo vendido" valor={formato(resumen.costoVendido)} /><ResumenFila label="Ganancia limpia" valor={formato(resumen.ganancia)} destacado /></Card>
    <Card className="success"><h2>Lista para instalar</h2><p>Esta versión guarda tus productos y ventas automáticamente en el dispositivo. Subida a Vercel, Android te deja instalarla como app desde Chrome.</p><div className="installBox"><p><b>Nombre:</b> Vitaler App</p><p><b>Tipo:</b> App instalable para Android</p><p><b>Guardado:</b> Automático</p></div></Card>
    <Card><h2>Alertas de stock</h2>{bajoStock.length === 0 ? <p className="muted">Todo bien por ahora. No hay productos con stock bajo.</p> : bajoStock.map((p) => <div className="stockAlert" key={p.id}><b>{p.nombre}</b><span>{p.stock} u.</span></div>)}</Card>
    <Card><h2>Datos guardados</h2><p className="muted">Los cambios quedan guardados automáticamente en este dispositivo.</p><button className="btn secondary" onClick={reiniciarDatos}>Reiniciar datos de prueba</button></Card>
  </div>;
}

function Productos({ productos, nuevoProducto, setNuevoProducto, agregarProducto, actualizarProducto, eliminarProducto, formato }) {
  return <div className="stack"><Card><h2>Agregar producto</h2><input placeholder="Nombre del producto" value={nuevoProducto.nombre} onChange={(e) => setNuevoProducto({ ...nuevoProducto, nombre: e.target.value })} /><input placeholder="Categoría" value={nuevoProducto.categoria} onChange={(e) => setNuevoProducto({ ...nuevoProducto, categoria: e.target.value })} /><div className="grid3"><input placeholder="Costo" type="number" value={nuevoProducto.costo} onChange={(e) => setNuevoProducto({ ...nuevoProducto, costo: e.target.value })} /><input placeholder="Precio" type="number" value={nuevoProducto.precio} onChange={(e) => setNuevoProducto({ ...nuevoProducto, precio: e.target.value })} /><input placeholder="Stock" type="number" value={nuevoProducto.stock} onChange={(e) => setNuevoProducto({ ...nuevoProducto, stock: e.target.value })} /></div><button className="btn" onClick={agregarProducto}><Plus size={18} /> Agregar producto</button></Card>
    {productos.map((p) => { const ganancia = p.precio - p.costo; const margen = p.precio > 0 ? (ganancia / p.precio) * 100 : 0; return <Card key={p.id}><div className="productHead"><div><input className="boldInput" value={p.nombre} onChange={(e) => actualizarProducto(p.id, 'nombre', e.target.value)} /><input value={p.categoria} onChange={(e) => actualizarProducto(p.id, 'categoria', e.target.value)} /></div><button className="iconBtn" onClick={() => eliminarProducto(p.id)}><Trash2 size={18} /></button></div><div className="grid3"><input type="number" value={p.costo} onChange={(e) => actualizarProducto(p.id, 'costo', e.target.value)} /><input type="number" value={p.precio} onChange={(e) => actualizarProducto(p.id, 'precio', e.target.value)} /><input type="number" value={p.stock} onChange={(e) => actualizarProducto(p.id, 'stock', e.target.value)} /></div><div className="dataGrid"><Dato label="Costo" value={formato(p.costo)} /><Dato label="Ganancia" value={formato(ganancia)} verde /><Dato label="Margen" value={`${margen.toFixed(1)}%`} /></div></Card>; })}
  </div>;
}

function Ventas({ productos, ventas, venta, setVenta, registrarVenta, formato }) {
  return <div className="stack"><Card><h2>Registrar venta</h2><select value={venta.productoId} onChange={(e) => setVenta({ ...venta, productoId: e.target.value })}><option value="">Elegir producto</option>{productos.map((p) => <option key={p.id} value={p.id}>{p.nombre} — stock {p.stock}</option>)}</select><input placeholder="Cantidad vendida" type="number" value={venta.cantidad} onChange={(e) => setVenta({ ...venta, cantidad: e.target.value })} /><button className="btn dark" onClick={registrarVenta}>Guardar venta</button></Card><Card><h2>Historial</h2>{ventas.length === 0 ? <p className="muted">Todavía no registraste ventas.</p> : [...ventas].reverse().map((v) => <div key={v.id} className="sale"><div><b>{v.nombre}</b><p>{v.fecha} · {v.cantidad} unidad/es</p></div><div className="right"><b>{formato(v.precio * v.cantidad)}</b><p>+{formato((v.precio - v.costo) * v.cantidad)}</p></div></div>)}</Card></div>;
}

function Card({ children, className = '' }) { return <section className={`card ${className}`}>{children}</section>; }
function Metric({ icon, titulo, valor }) { return <Card><div className="metricIcon">{icon}</div><p className="small">{titulo}</p><b className="metricValue">{valor}</b></Card>; }
function NavButton({ activo, onClick, icon, label }) { return <button onClick={onClick} className={`navBtn ${activo ? 'active' : ''}`}>{React.cloneElement(icon, { size: 21 })}<span>{label}</span></button>; }
function ResumenFila({ label, valor, destacado }) { return <div className="row"><span>{label}</span><b className={destacado ? 'green' : ''}>{valor}</b></div>; }
function Dato({ label, value, verde }) { return <div className="dato"><span>{label}</span><b className={verde ? 'green' : ''}>{value}</b></div>; }

createRoot(document.getElementById('root')).render(<App />);
