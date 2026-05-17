// ===== MENÚ MÓVIL =====
function toggleMenu() {
  const nav = document.getElementById('nav-mobile');
  nav.classList.toggle('active');
}

// ===== MARCAR ENLACE ACTIVO =====
document.addEventListener('DOMContentLoaded', function () {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-desktop a, .nav-mobile a').forEach(function (link) {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
});

// ===== PRODUCTOS =====
async function registrarProducto(event) {
  event.preventDefault();

  const nombre = document.getElementById('prod-nombre').value.trim();
  const categoria = document.getElementById('prod-categoria').value.trim();
  const marca = document.getElementById('prod-marca').value.trim();
  const modelo = document.getElementById('prod-modelo').value.trim();

  if (!nombre) {
    alert('El nombre del producto es obligatorio.');
    return;
  }

  const res = await fetch('/api/productos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre_producto: nombre, categoria, marca, modelo })
  });
  const result = await res.json();
  alert(result.message);
  document.getElementById('form-producto').reset();
  cargarProductos();
}

async function eliminarProducto(id) {
  if (!confirm('¿Está seguro de eliminar este producto?')) return;
  const res = await fetch('/api/productos/' + id, { method: 'DELETE' });
  const result = await res.json();
  alert(result.message);
  cargarProductos();
}

async function cargarProductos() {
  const tbody = document.getElementById('tbody-productos');
  if (!tbody) return;

  const res = await fetch('/api/productos');
  const productos = await res.json();

  if (productos.length === 0) {
    tbody.innerHTML = '<tr class="empty-row"><td colspan="6">No hay productos registrados</td></tr>';
  } else {
    tbody.innerHTML = productos.map(p => `
      <tr>
        <td style="font-family:monospace">${p.idproducto}</td>
        <td><strong>${p.nombre_producto}</strong></td>
        <td>${p.categoria || '—'}</td>
        <td>${p.marca || '—'}</td>
        <td>${p.modelo || '—'}</td>
        <td><button class="btn-delete" onclick="eliminarProducto(${p.idproducto})" title="Eliminar">🗑️</button></td>
      </tr>
    `).join('');
  }

  cargarSelectProductos(productos);
}

// ===== BODEGA =====
async function cargarSelectProductos(productos) {
  const select = document.getElementById('bod-producto');
  if (!select) return;

  if (!productos) {
    const res = await fetch('/api/productos');
    productos = await res.json();
  }

  const currentVal = select.value;
  select.innerHTML = '<option value="">Seleccionar producto</option>';
  productos.forEach(p => {
    select.innerHTML += `<option value="${p.idproducto}">${p.nombre_producto}</option>`;
  });
  if (currentVal) select.value = currentVal;
}

async function registrarBodega(event) {
  event.preventDefault();

  const id_producto = document.getElementById('bod-producto').value;
  const fecha_ingreso = document.getElementById('bod-fecha').value || new Date().toISOString().split('T')[0];
  const cantidad = document.getElementById('bod-cantidad').value.trim();
  const proveedor = document.getElementById('bod-proveedor').value.trim();
  const bodegacol = document.getElementById('bod-bodega').value.trim();

  const res = await fetch('/api/bodega', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id_producto, fecha_ingreso, cantidad, proveedor, bodegacol })
  });
  const result = await res.json();
  alert(result.message);
  document.getElementById('form-bodega').reset();
  cargarBodega();
}

async function eliminarBodega(id) {
  if (!confirm('¿Está seguro de eliminar este registro?')) return;
  const res = await fetch('/api/bodega/' + id, { method: 'DELETE' });
  const result = await res.json();
  alert(result.message);
  cargarBodega();
}

async function cargarBodega() {
  const tbody = document.getElementById('tbody-bodega');
  if (!tbody) return;

  const res = await fetch('/api/bodega');
  const registros = await res.json();

  if (registros.length === 0) {
    tbody.innerHTML = '<tr class="empty-row"><td colspan="7">No hay registros de bodega</td></tr>';
  } else {
    tbody.innerHTML = registros.map(b => `
      <tr>
        <td style="font-family:monospace">${b.id_ingreso}</td>
        <td><strong>${b.nombre_producto || '—'}</strong></td>
        <td>${b.fecha_ingreso}</td>
        <td>${b.cantidad || '—'}</td>
        <td>${b.proveedor || '—'}</td>
        <td>${b.bodegacol || '—'}</td>
        <td><button class="btn-delete" onclick="eliminarBodega(${b.id_ingreso})" title="Eliminar">🗑️</button></td>
      </tr>
    `).join('');
  }
}

// ===== INICIALIZAR =====
document.addEventListener('DOMContentLoaded', function () {
  cargarProductos();
  cargarBodega();
  cargarSelectProductos();
});