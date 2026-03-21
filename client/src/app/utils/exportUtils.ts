import type { Booking } from '../types';

export const exportToCSV = (data: any[], filename: string) => {
  if (!data || data.length === 0) {
    console.warn('No data to export');
    return;
  }

  // Get headers from first object
  const headers = Object.keys(data[0]);
  
  // Create CSV content
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        // Handle dates, objects, and strings with commas
        if (value instanceof Date) {
          return value.toISOString();
        }
        if (typeof value === 'object') {
          return JSON.stringify(value).replace(/,/g, ';');
        }
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        return value;
      }).join(',')
    )
  ].join('\n');

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportBookingsToCSV = (bookings: Booking[]) => {
  const exportData = bookings.map(booking => ({
    ID: booking.id,
    Club: booking.clubName,
    Teren: booking.courtName,
    'Data Start': new Date(booking.startTime).toLocaleString('ro-RO'),
    'Data Sfârșit': new Date(booking.endTime).toLocaleString('ro-RO'),
    'Durată (min)': booking.duration,
    Status: booking.status,
    'Preț (RON)': booking.totalPrice,
    'Status Plată': booking.paymentStatus,
  }));

  const today = new Date().toISOString().split('T')[0];
  exportToCSV(exportData, `rezervari-${today}`);
};

export const exportRevenueToPDF = async (data: any, clubName: string) => {
  // Create a simple HTML report
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Raport Venituri - ${clubName}</title>
        <style>
          body {
            font-family: 'Inter', Arial, sans-serif;
            padding: 40px;
            color: #182359;
          }
          h1 {
            color: #005D8F;
            border-bottom: 3px solid #F58536;
            padding-bottom: 10px;
          }
          .summary {
            background: #DBE5FF;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
          }
          .summary-item {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #6EA1C7;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }
          th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #EBEBEB;
          }
          th {
            background: #005D8F;
            color: white;
          }
          .footer {
            margin-top: 40px;
            text-align: center;
            color: #6EA1C7;
            font-size: 12px;
          }
        </style>
      </head>
      <body>
        <h1>Raport Venituri - ${clubName}</h1>
        <p>Generat la: ${new Date().toLocaleString('ro-RO')}</p>
        
        <div class="summary">
          <h2>Sumar</h2>
          <div class="summary-item">
            <span>Venituri Totale:</span>
            <strong>${data.totalRevenue || 0} RON</strong>
          </div>
          <div class="summary-item">
            <span>Număr Rezervări:</span>
            <strong>${data.totalBookings || 0}</strong>
          </div>
          <div class="summary-item">
            <span>Rata de Ocupare:</span>
            <strong>${data.occupancyRate || 0}%</strong>
          </div>
        </div>

        <div class="footer">
          <p>QuickCourt - Platformă de rezervări terenuri de padel</p>
        </div>
      </body>
    </html>
  `;

  // Create a new window and print
  const printWindow = window.open('', '', 'width=800,height=600');
  if (printWindow) {
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    
    // Wait for content to load then print
    setTimeout(() => {
      printWindow.print();
    }, 250);
  }
};
