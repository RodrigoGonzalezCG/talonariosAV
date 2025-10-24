// Logo en base64 - Si tienes el logo en PNG, usa convertir-logo.html para obtener el base64
// Por ahora usaremos un logo simple dibujado con formas
const logoBase64 = '';

// Actualizar mensaje informativo cuando cambien los números
function updateInfoMessage() {
    const startNumber = document.getElementById('startNumber').value || '1';
    const endNumber = document.getElementById('endNumber').value || '1';
    
    document.getElementById('startInfo').textContent = startNumber;
    document.getElementById('endInfo').textContent = endNumber;
}

// Event listeners para actualizar el mensaje
document.getElementById('startNumber').addEventListener('input', updateInfoMessage);
document.getElementById('endNumber').addEventListener('input', updateInfoMessage);

document.getElementById('form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const storeName = document.getElementById('storeName').value;
    const startNumber = parseInt(document.getElementById('startNumber').value);
    const endNumber = parseInt(document.getElementById('endNumber').value);
    const statusDiv = document.getElementById('status');
    
    // Validaciones
    if (startNumber > endNumber) {
        showStatus('El número de inicio debe ser menor o igual al número de fin', 'error');
        return;
    }
    
    if (endNumber - startNumber > 100) {
        showStatus('El rango no puede ser mayor a 100 páginas', 'error');
        return;
    }
    
    if (endNumber > 100) {
        showStatus('El número de fin no puede ser mayor a 100', 'error');
        return;
    }
    
    showStatus('Generando PDF... Por favor espera', 'loading');
    
    try {
        await generatePDF(storeName, startNumber, endNumber);
        showStatus('¡PDF generado exitosamente!', 'success');
    } catch (error) {
        console.error(error);
        showStatus('Error al generar PDF: ' + error.message, 'error');
    }
});

function showStatus(message, type) {
    const statusDiv = document.getElementById('status');
    statusDiv.textContent = message;
    statusDiv.className = 'status show ' + type;
    
    if (type === 'success') {
        setTimeout(() => {
            statusDiv.classList.remove('show');
        }, 3000);
    }
}

function formatNumber(num) {
    return num.toString().padStart(4, '0');
}

async function generatePDF(storeName, startNumber, endNumber) {
    const { jsPDF } = window.jspdf;
    
    // Tamaño A5: 148mm x 210mm
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a5'
    });
    
    let isFirstPage = true;
    
    for (let i = startNumber; i <= endNumber; i++) {
        if (!isFirstPage) {
            doc.addPage('a5', 'portrait');
        }
        isFirstPage = false;
        
        drawNotaDevolucion(doc, storeName, i);
    }
    
    const fileName = 'Notas-Devolucion-AV-' + formatNumber(startNumber) + '-a-AV-' + formatNumber(endNumber) + '.pdf';
    doc.save(fileName);
}

function drawLogo(doc, x, y, width, height) {
    // Dibujar logo American Vending estilizado
    doc.setDrawColor(0);
    doc.setFillColor(0, 0, 0);
    
    // Letra A estilizada
    const scale = width / 40;
    doc.setLineWidth(0.8);
    doc.line(x + 5*scale, y + 15*scale, x + 10*scale, y);
    doc.line(x + 10*scale, y, x + 15*scale, y + 15*scale);
    doc.line(x + 7*scale, y + 8*scale, x + 13*scale, y + 8*scale);
    
    // Letra V estilizada
    doc.line(x + 20*scale, y, x + 25*scale, y + 15*scale);
    doc.line(x + 25*scale, y + 15*scale, x + 30*scale, y);
}

function drawNotaDevolucion(doc, storeName, number) {
    // Configuración de fuentes
    doc.setFont('helvetica');
    
    // Dibujar logo desde imagen
    try {
        // Intentar cargar y dibujar el logo desde imagen
        // Nota: Asegúrate de que el archivo 'images/logoAV..png' existe
        doc.addImage('images/logoAV..png', 'PNG', 15, 10, 30, 15); // x, y, width, height
    } catch (error) {
        // Si no se puede cargar la imagen, usar el logo dibujado como respaldo
        drawLogo(doc, 15, 10, 20, 15);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text('AMERICAN VENDING', 15, 25);
    }
    
    // Número de documento en la esquina superior derecha
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    const docNumber = 'AV-' + formatNumber(number);
    doc.text(docNumber, 130, 15, { align: 'right' });
    
    // Título principal centrado
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('NOTA DE DEVOLUCIÓN', 74, 35, { align: 'center' });
    
    // Línea separadora
    doc.setLineWidth(0.3);
    doc.line(10, 38, 138, 38);
    
    // Fecha y Hora
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Fecha:', 15, 48);
    
    // Campo de fecha con formato ______ / ______ / ______
    const fechaX = 28;
    const fechaY = 47;
    
    // Dibujar líneas de entrada con formato ______ / ______ / ______
    doc.setLineWidth(0.3);
    // Día (6 espacios)
    doc.line(fechaX, fechaY, fechaX + 12, fechaY);
    // Barra separadora
    doc.text('/', fechaX + 14, fechaY);
    // Mes (6 espacios)
    doc.line(fechaX + 16, fechaY, fechaX + 28, fechaY);
    // Barra separadora
    doc.text('/', fechaX + 30, fechaY);
    // Año (6 espacios)
    doc.line(fechaX + 32, fechaY, fechaX + 44, fechaY);
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Hora:', 85, 48);
    doc.setLineWidth(0.3);
    doc.line(96, 48, 106, 48);
    doc.text(':', 108, 48);
    doc.line(110, 48, 120, 48);
    
    // Sucursal con fondo gris claro
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Sucursal:', 15, 58);
    doc.setFont('helvetica', 'normal');
    doc.setFillColor(245, 245, 245);
    doc.rect(32, 54, 106, 6, 'F');
    doc.setFontSize(10);
    doc.text(storeName, 35, 58.5);
    
    // Datos Proveedor
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Datos Proveedor:', 15, 68);
    doc.setLineWidth(0.3);
    doc.rect(15, 70, 123, 22);
    
    // Tabla de artículos
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    
    const tableY = 98;
    const col1X = 15;
    const col1W = 18;
    const col2X = col1X + col1W;
    const col2W = 75;
    const col3X = col2X + col2W;
    const col3W = 30;
    const rowHeight = 7;
    
    // Encabezados de tabla con fondo gris
    doc.setFillColor(220, 220, 220);
    doc.rect(col1X, tableY, col1W, rowHeight, 'FD');
    doc.setDrawColor(0, 0, 0);
    doc.setFillColor(255, 255, 255);
    doc.text('CANT', col1X + col1W/2, tableY + 4.5, { align: 'center' });
    
    doc.setFillColor(220, 220, 220);
    doc.rect(col2X, tableY, col2W, rowHeight, 'FD');
    doc.setDrawColor(0, 0, 0);
    doc.setFillColor(255, 255, 255);
    doc.text('DESCRIPCIÓN ARTÍCULO', col2X + col2W/2, tableY + 4.5, { align: 'center' });
    
    doc.setFillColor(220, 220, 220);
    doc.rect(col3X, tableY, col3W, rowHeight, 'FD');
    doc.setDrawColor(0, 0, 0);
    doc.setFillColor(255, 255, 255);
    doc.text('CÓDIGO', col3X + col3W/2, tableY + 4.5, { align: 'center' });
    
    // Filas vacías
    doc.setFont('helvetica', 'normal');
    for (let row = 0; row < 5; row++) {
        const yPos = tableY + rowHeight + (row * rowHeight);
        doc.rect(col1X, yPos, col1W, rowHeight);
        doc.rect(col2X, yPos, col2W, rowHeight);
        doc.rect(col3X, yPos, col3W, rowHeight);
    }
    
    // Motivo Devolución
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Motivo Devolución:', 15, 147);
    doc.setFont('helvetica', 'normal');
    doc.rect(15, 150, 123, 25);
    
    // Firmas
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Firma Cliente:', 15, 184);
    doc.text('Firma Proveedor:', 78, 184);
    
    doc.setLineWidth(0.3);
    doc.rect(15, 187, 55, 18);
    doc.rect(78, 187, 60, 18);
    
    // Líneas para firmas
    doc.setLineWidth(0.2);
    doc.line(20, 200, 65, 200);
    doc.line(83, 200, 133, 200);
    
    // Borde exterior de la página eliminado para mejor apariencia
}
