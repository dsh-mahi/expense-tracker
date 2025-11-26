import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Transaction } from '../context/TransactionContext';
import { format } from 'date-fns';

export const generateMonthlyReport = (transactions: Transaction[], month: number, year: number) => {
  const doc = new jsPDF();

  const filtered = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === month && d.getFullYear() === year;
  });

  const totalIncome = filtered
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = filtered
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const balance = totalIncome - totalExpense;

  doc.text(`Monthly Report: ${month + 1}/${year}`, 14, 20);
  doc.text(`Total Income: $${totalIncome.toFixed(2)}`, 14, 30);
  doc.text(`Total Expense: $${totalExpense.toFixed(2)}`, 14, 40);
  doc.text(`Balance: $${balance.toFixed(2)}`, 14, 50);

  const tableData = filtered.map(t => [
    format(new Date(t.date), 'yyyy-MM-dd'),
    t.category,
    t.type,
    `$${t.amount.toFixed(2)}`,
    t.notes || ''
  ]);

  autoTable(doc, {
    startY: 60,
    head: [['Date', 'Category', 'Type', 'Amount', 'Notes']],
    body: tableData,
  });

  doc.save(`report_${month + 1}_${year}.pdf`);
};

export const generateSavingsReport = (savings: any[], currencySymbol: string = '$') => {
  try {
    // Don't generate if there's no data
    if (!savings || savings.length === 0) {
      alert('No savings data available to generate report.');
      return;
    }

    const pdf = new jsPDF();
    
    // Title
    pdf.setFontSize(20);
    pdf.text('Savings Report', 14, 22);
    
    // Date
    pdf.setFontSize(10);
    pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
    
    // Calculate totals
    const totalCurrent = savings.reduce((sum, s) => sum + (s.currentAmount || 0), 0);
    const totalGoal = savings.reduce((sum, s) => sum + (s.goalAmount || 0), 0);
    const progress = totalGoal > 0 ? ((totalCurrent / totalGoal) * 100).toFixed(1) : 'N/A';
    
    // Summary section
    pdf.setFontSize(14);
    pdf.text('Summary', 14, 42);
    pdf.setFontSize(10);
    pdf.text(`Total Savings: ${currencySymbol}${totalCurrent.toFixed(2)}`, 14, 50);
    if (totalGoal > 0) {
      pdf.text(`Total Goal: ${currencySymbol}${totalGoal.toFixed(2)}`, 14, 56);
      pdf.text(`Overall Progress: ${progress}%`, 14, 62);
    }
    
    // Table headers
    const headers = [['Name', 'Current', 'Goal', 'Progress', 'Target Date']];
    
    // Table data
    const data = savings.map(saving => {
      const prog = saving.goalAmount ? ((saving.currentAmount / saving.goalAmount) * 100).toFixed(0) : 'N/A';
      return [
        saving.name || 'Unnamed',
        `${currencySymbol}${(saving.currentAmount || 0).toFixed(2)}`,
        saving.goalAmount ? `${currencySymbol}${saving.goalAmount.toFixed(2)}` : 'N/A',
        `${prog}%`,
        saving.targetDate ? new Date(saving.targetDate).toLocaleDateString() : 'N/A'
      ];
    });
    
    // Generate table using autoTable
    autoTable(pdf, {
      head: headers,
      body: data,
      startY: totalGoal > 0 ? 70 : 60,
      theme: 'grid',
      headStyles: { fillColor: [118, 75, 162] },
      styles: { fontSize: 9 }
    });
    
    // Save the PDF
    pdf.save(`savings-report-${new Date().toISOString().split('T')[0]}.pdf`);
  } catch (error) {
    console.error('Error generating savings report:', error);
    alert('Failed to generate savings report. Please try again.');
  }
};

export const generateDebtsReport = (debts: any[], currencySymbol: string = '$') => {
  try {
    // Don't generate if there's no data
    if (!debts || debts.length === 0) {
      alert('No debts or dues data available to generate report.');
      return;
    }

    const pdf = new jsPDF();
    
    // Title
    pdf.setFontSize(20);
    pdf.text('Debts & Dues Report', 14, 22);
    
    // Date
    pdf.setFontSize(10);
    pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
    
    // Separate debts and dues
    const debtItems = debts.filter(d => d.type === 'debt');
    const dueItems = debts.filter(d => d.type === 'due');
    
    // Calculate totals
    const totalDebts = debtItems.reduce((sum, d) => d.status !== 'paid' ? sum + (d.amount || 0) : sum, 0);
    const totalDues = dueItems.reduce((sum, d) => d.status !== 'paid' ? sum + (d.amount || 0) : sum, 0);
    
    // Summary section
    pdf.setFontSize(14);
    pdf.text('Summary', 14, 42);
    pdf.setFontSize(10);
    pdf.text(`Total Debts Owed: ${currencySymbol}${totalDebts.toFixed(2)}`, 14, 50);
    pdf.text(`Total Dues to Receive: ${currencySymbol}${totalDues.toFixed(2)}`, 14, 56);
    pdf.text(`Net Position: ${currencySymbol}${(totalDues - totalDebts).toFixed(2)}`, 14, 62);
    
    let currentY = 72;
    
    // Debts section
    if (debtItems.length > 0) {
      pdf.setFontSize(14);
      pdf.text('Debts', 14, currentY);
      currentY += 8;
      
      const debtHeaders = [['Name', 'Counterparty', 'Amount', 'Due Date', 'Status']];
      const debtData = debtItems.map(debt => [
        debt.name || 'Unnamed',
        debt.counterparty || 'N/A',
        `${currencySymbol}${(debt.amount || 0).toFixed(2)}`,
        debt.dueDate ? new Date(debt.dueDate).toLocaleDateString() : 'N/A',
        (debt.status || 'open').replace('-', ' ').toUpperCase()
      ]);
      
      autoTable(pdf, {
        head: debtHeaders,
        body: debtData,
        startY: currentY,
        theme: 'grid',
        headStyles: { fillColor: [235, 68, 90] },
        styles: { fontSize: 9 }
      });
      
      currentY = (pdf as any).lastAutoTable.finalY + 10;
    }
    
    // Dues section
    if (dueItems.length > 0) {
      pdf.setFontSize(14);
      pdf.text('Dues', 14, currentY);
      currentY += 8;
      
      const dueHeaders = [['Name', 'Counterparty', 'Amount', 'Due Date', 'Status']];
      const dueData = dueItems.map(debt => [
        debt.name || 'Unnamed',
        debt.counterparty || 'N/A',
        `${currencySymbol}${(debt.amount || 0).toFixed(2)}`,
        debt.dueDate ? new Date(debt.dueDate).toLocaleDateString() : 'N/A',
        (debt.status || 'open').replace('-', ' ').toUpperCase()
      ]);
      
      autoTable(pdf, {
        head: dueHeaders,
        body: dueData,
        startY: currentY,
        theme: 'grid',
        headStyles: { fillColor: [45, 211, 111] },
        styles: { fontSize: 9 }
      });
    }
    
    // Save the PDF
    pdf.save(`debts-dues-report-${new Date().toISOString().split('T')[0]}.pdf`);
  } catch (error) {
    console.error('Error generating debts report:', error);
    alert('Failed to generate debts/dues report. Please try again.');
  }
};
