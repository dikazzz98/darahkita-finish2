import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

class ExportService {
  constructor() {
    this.defaultFileName = 'export';
    this.defaultSheetName = 'Sheet1';
  }

  // Export to CSV
  toCSV(data, options = {}) {
    try {
      const {
        fileName = this.defaultFileName,
        headers = true,
        delimiter = ',',
        encoding = 'utf-8'
      } = options;

      // Convert data to CSV format
      let csv = '';

      // Add headers
      if (headers && data.length > 0) {
        const headerRow = Object.keys(data[0]).join(delimiter);
        csv += headerRow + '\n';
      }

      // Add data rows
      data.forEach(row => {
        const values = Object.values(row).map(value => {
          // Handle values that contain delimiter or quotes
          if (typeof value === 'string' && (value.includes(delimiter) || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        });
        csv += values.join(delimiter) + '\n';
      });

      // Create blob and download
      const blob = new Blob([csv], { type: `text/csv;charset=${encoding};` });
      saveAs(blob, `${fileName}.csv`);

      return { success: true, message: 'CSV berhasil diekspor' };
    } catch (error) {
      console.error('Error exporting to CSV:', error);
      return { success: false, message: 'Gagal mengekspor CSV' };
    }
  }

  // Export to Excel
  toExcel(data, options = {}) {
    try {
      const {
        fileName = this.defaultFileName,
        sheetName = this.defaultSheetName,
        headers = true,
        columnWidths = 'auto'
      } = options;

      // Create worksheet
      const ws = XLSX.utils.json_to_sheet(data, { header: headers ? undefined : [] });

      // Set column widths if specified
      if (columnWidths !== 'auto' && Array.isArray(columnWidths)) {
        ws['!cols'] = columnWidths.map(width => ({ wch: width }));
      }

      // Create workbook
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, sheetName);

      // Generate and download
      XLSX.writeFile(wb, `${fileName}.xlsx`);

      return { success: true, message: 'Excel berhasil diekspor' };
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      return { success: false, message: 'Gagal mengekspor Excel' };
    }
  }

  // Export to PDF
  toPDF(data, options = {}) {
    try {
      const {
        fileName = this.defaultFileName,
        title = 'Data Export',
        author = 'DarahKita',
        orientation = 'portrait',
        unit = 'mm',
        format = 'a4',
        columns = null,
        styles = {}
      } = options;

      // Create PDF document
      const doc = new jsPDF({
        orientation,
        unit,
        format
      });

      // Set metadata
      doc.setProperties({
        title,
        author,
        creator: 'DarahKita Export Service'
      });

      // Add title
      doc.setFontSize(16);
      doc.text(title, 14, 22);
      doc.setFontSize(10);
      doc.text(`Diekspor pada: ${new Date().toLocaleDateString('id-ID')}`, 14, 30);

      // Prepare table data
      const tableData = data.map(row => Object.values(row));
      const tableColumns = columns || (data.length > 0 ? Object.keys(data[0]) : []);

      // Add table
      doc.autoTable({
        head: [tableColumns],
        body: tableData,
        startY: 35,
        styles: {
          fontSize: 8,
          cellPadding: 2,
          ...styles
        },
        headStyles: {
          fillColor: [198, 40, 40],
          textColor: 255,
          fontStyle: 'bold',
          ...styles.head
        },
        alternateRowStyles: {
          fillColor: [245, 245, 245],
          ...styles.alternate
        }
      });

      // Save PDF
      doc.save(`${fileName}.pdf`);

      return { success: true, message: 'PDF berhasil diekspor' };
    } catch (error) {
      console.error('Error exporting to PDF:', error);
      return { success: false, message: 'Gagal mengekspor PDF' };
    }
  }

  // Export to JSON
  toJSON(data, options = {}) {
    try {
      const {
        fileName = this.defaultFileName,
        pretty = true,
        replacer = null,
        space = 2
      } = options;

      // Convert to JSON string
      const jsonString = JSON.stringify(data, replacer, pretty ? space : undefined);

      // Create blob and download
      const blob = new Blob([jsonString], { type: 'application/json' });
      saveAs(blob, `${fileName}.json`);

      return { success: true, message: 'JSON berhasil diekspor' };
    } catch (error) {
      console.error('Error exporting to JSON:', error);
      return { success: false, message: 'Gagal mengekspor JSON' };
    }
  }

  // Export to HTML
  toHTML(data, options = {}) {
    try {
      const {
        fileName = this.defaultFileName,
        title = 'Data Export',
        css = '',
        tableClass = 'export-table'
      } = options;

      // Generate HTML table
      let html = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${title}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #c62828; }
        .export-table { border-collapse: collapse; width: 100%; margin-top: 20px; }
        .export-table th { background-color: #c62828; color: white; padding: 10px; text-align: left; }
        .export-table td { border: 1px solid #ddd; padding: 8px; }
        .export-table tr:nth-child(even) { background-color: #f2f2f2; }
        .export-table tr:hover { background-color: #ddd; }
        ${css}
    </style>
</head>
<body>
    <h1>${title}</h1>
    <p>Diekspor pada: ${new Date().toLocaleString('id-ID')}</p>
    <table class="${tableClass}">`;

      // Add headers
      if (data.length > 0) {
        html += '<thead><tr>';
        Object.keys(data[0]).forEach(key => {
          html += `<th>${key}</th>`;
        });
        html += '</tr></thead>';
      }

      // Add data rows
      html += '<tbody>';
      data.forEach(row => {
        html += '<tr>';
        Object.values(row).forEach(value => {
          html += `<td>${value || '-'}</td>`;
        });
        html += '</tr>';
      });
      html += '</tbody></table></body></html>';

      // Create blob and download
      const blob = new Blob([html], { type: 'text/html' });
      saveAs(blob, `${fileName}.html`);

      return { success: true, message: 'HTML berhasil diekspor' };
    } catch (error) {
      console.error('Error exporting to HTML:', error);
      return { success: false, message: 'Gagal mengekspor HTML' };
    }
  }

  // Export to XML
  toXML(data, options = {}) {
    try {
      const {
        fileName = this.defaultFileName,
        rootElement = 'data',
        itemElement = 'item'
      } = options;

      // Generate XML
      let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
      xml += `<${rootElement}>\n`;

      data.forEach((item, index) => {
        xml += `  <${itemElement} id="${index + 1}">\n`;
        Object.entries(item).forEach(([key, value]) => {
          // Sanitize value for XML
          const sanitizedValue = String(value).replace(/[<>&"']/g, (char) => {
            const entities = {
              '<': '&lt;',
              '>': '&gt;',
              '&': '&amp;',
              '"': '&quot;',
              "'": '&apos;'
            };
            return entities[char] || char;
          });
          xml += `    <${key}>${sanitizedValue}</${key}>\n`;
        });
        xml += `  </${itemElement}>\n`;
      });

      xml += `</${rootElement}>`;

      // Create blob and download
      const blob = new Blob([xml], { type: 'application/xml' });
      saveAs(blob, `${fileName}.xml`);

      return { success: true, message: 'XML berhasil diekspor' };
    } catch (error) {
      console.error('Error exporting to XML:', error);
      return { success: false, message: 'Gagal mengekspor XML' };
    }
  }

  // Export to Text
  toText(data, options = {}) {
    try {
      const {
        fileName = this.defaultFileName,
        separator = '\t',
        includeHeaders = true
      } = options;

      let text = '';

      // Add headers
      if (includeHeaders && data.length > 0) {
        text += Object.keys(data[0]).join(separator) + '\n';
      }

      // Add data
      data.forEach(row => {
        text += Object.values(row).join(separator) + '\n';
      });

      // Create blob and download
      const blob = new Blob([text], { type: 'text/plain' });
      saveAs(blob, `${fileName}.txt`);

      return { success: true, message: 'TXT berhasil diekspor' };
    } catch (error) {
      console.error('Error exporting to TXT:', error);
      return { success: false, message: 'Gagal mengekspor TXT' };
    }
  }

  // Export specific data types
  exportBloodStock(data, options = {}) {
    const {
      format = 'excel',
      fileName = 'stok-darah',
      title = 'Laporan Stok Darah'
    } = options;

    const formattedData = data.map(item => ({
      'Rumah Sakit': item.hospital_name,
      'Kota': item.city,
      'Golongan Darah': item.blood_type,
      'Jumlah (Kantong)': item.quantity,
      'Status': item.quantity > 50 ? 'Aman' : item.quantity > 20 ? 'Sedang' : item.quantity > 0 ? 'Kritis' : 'Habis',
      'Update Terakhir': new Date(item.last_updated).toLocaleDateString('id-ID')
    }));

    return this.exportData(formattedData, { format, fileName, title });
  }

  exportDonationHistory(data, options = {}) {
    const {
      format = 'excel',
      fileName = 'riwayat-donasi',
      title = 'Riwayat Donor Darah'
    } = options;

    const formattedData = data.map(item => ({
      'Tanggal': new Date(item.date).toLocaleDateString('id-ID'),
      'Lokasi': item.location,
      'Golongan Darah': item.bloodType,
      'Jumlah': `${item.quantity} kantong`,
      'Status': item.status
    }));

    return this.exportData(formattedData, { format, fileName, title });
  }

  exportDonors(data, options = {}) {
    const {
      format = 'excel',
      fileName = 'data-pendonor',
      title = 'Data Pendonor Darah'
    } = options;

    const formattedData = data.map(item => ({
      'Nama': item.full_name,
      'Email': item.email,
      'Telepon': item.phone,
      'Golongan Darah': item.blood_type,
      'Rhesus': item.rhesus,
      'Kota': item.city,
      'Total Donasi': item.total_donations || 0,
      'Donasi Terakhir': item.last_donation_date ? new Date(item.last_donation_date).toLocaleDateString('id-ID') : '-',
      'Status': item.is_verified ? 'Terverifikasi' : 'Belum Verifikasi'
    }));

    return this.exportData(formattedData, { format, fileName, title });
  }

  exportRequests(data, options = {}) {
    const {
      format = 'excel',
      fileName = 'permintaan-darah',
      title = 'Permintaan Darah'
    } = options;

    const urgencyMap = {
      low: 'Rendah',
      medium: 'Sedang',
      high: 'Tinggi',
      emergency: 'Darurat'
    };

    const formattedData = data.map(item => ({
      'Pasien': item.patient_name,
      'Golongan Darah': item.blood_type,
      'Jumlah': `${item.quantity} kantong`,
      'Urgensi': urgencyMap[item.urgency] || item.urgency,
      'Rumah Sakit': item.hospital_name,
      'Tanggal': new Date(item.created_at).toLocaleDateString('id-ID'),
      'Status': item.status
    }));

    return this.exportData(formattedData, { format, fileName, title });
  }

  // Generic export method
  exportData(data, options = {}) {
    const {
      format = 'excel',
      fileName = this.defaultFileName,
      title = 'Data Export'
    } = options;

    switch (format.toLowerCase()) {
      case 'csv':
        return this.toCSV(data, { fileName, ...options });
      case 'excel':
      case 'xlsx':
        return this.toExcel(data, { fileName, ...options });
      case 'pdf':
        return this.toPDF(data, { fileName, title, ...options });
      case 'json':
        return this.toJSON(data, { fileName, ...options });
      case 'html':
        return this.toHTML(data, { fileName, title, ...options });
      case 'xml':
        return this.toXML(data, { fileName, ...options });
      case 'txt':
        return this.toText(data, { fileName, ...options });
      default:
        return this.toExcel(data, { fileName, ...options });
    }
  }

  // Print data
  printData(data, options = {}) {
    const {
      title = 'Print Data',
      styles = {}
    } = options;

    // Create print window
    const printWindow = window.open('', '_blank');
    
    if (!printWindow) {
      alert('Popup blocker detected. Please allow popups for this site.');
      return { success: false, message: 'Gagal membuka jendela print' };
    }

    // Generate HTML
    let html = `<!DOCTYPE html>
<html>
<head>
    <title>${title}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #c62828; }
        table { border-collapse: collapse; width: 100%; margin-top: 20px; }
        th { background-color: #c62828; color: white; padding: 10px; text-align: left; }
        td { border: 1px solid #ddd; padding: 8px; }
        tr:nth-child(even) { background-color: #f2f2f2; }
        @media print {
            button { display: none; }
        }
        ${styles}
    </style>
</head>
<body>
    <h1>${title}</h1>
    <p>Diekspor pada: ${new Date().toLocaleString('id-ID')}</p>
    <button onclick="window.print()">Print</button>
    <table>`;

    // Add headers
    if (data.length > 0) {
      html += '<thead><tr>';
      Object.keys(data[0]).forEach(key => {
        html += `<th>${key}</th>`;
      });
      html += '</tr></thead>';
    }

    // Add data rows
    html += '<tbody>';
    data.forEach(row => {
      html += '<tr>';
      Object.values(row).forEach(value => {
        html += `<td>${value || '-'}</td>`;
      });
      html += '</tr>';
    });
    html += '</tbody></table></body></html>';

    // Write to print window
    printWindow.document.write(html);
    printWindow.document.close();

    return { success: true, message: 'Data siap untuk diprint' };
  }

  // Copy to clipboard
  copyToClipboard(data, options = {}) {
    try {
      const {
        format = 'csv',
        delimiter = '\t'
      } = options;

      let text = '';

      if (format === 'csv') {
        // Format as CSV
        if (data.length > 0) {
          text += Object.keys(data[0]).join(delimiter) + '\n';
        }
        data.forEach(row => {
          text += Object.values(row).join(delimiter) + '\n';
        });
      } else if (format === 'json') {
        text = JSON.stringify(data, null, 2);
      } else {
        text = data.toString();
      }

      // Copy to clipboard
      navigator.clipboard.writeText(text);

      return { success: true, message: 'Data disalin ke clipboard' };
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      return { success: false, message: 'Gagal menyalin ke clipboard' };
    }
  }

  // Get available export formats
  getExportFormats() {
    return [
      { value: 'excel', label: 'Microsoft Excel (.xlsx)', icon: '📊' },
      { value: 'csv', label: 'CSV (.csv)', icon: '📄' },
      { value: 'pdf', label: 'PDF (.pdf)', icon: '📑' },
      { value: 'json', label: 'JSON (.json)', icon: '🔧' },
      { value: 'html', label: 'HTML (.html)', icon: '🌐' },
      { value: 'xml', label: 'XML (.xml)', icon: '📋' },
      { value: 'txt', label: 'Text (.txt)', icon: '📝' }
    ];
  }
}

// Create singleton instance
const exportService = new ExportService();

export default exportService;