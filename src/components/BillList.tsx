import React from 'react';
import { BillRecord } from '../types';
import { Trash2, Droplets, Zap, Calendar } from 'lucide-react';
import { db } from '../firebase';
import { deleteDoc, doc } from 'firebase/firestore';

interface BillListProps {
  bills: BillRecord[];
}

export function BillList({ bills }: BillListProps) {
  const handleDelete = async (id: string) => {
    if (window.confirm('確定要刪除這筆紀錄嗎？')) {
      try {
        await deleteDoc(doc(db, 'bills', id));
      } catch (error) {
        console.error('Delete error:', error);
      }
    }
  };

  // Group by year
  const groupedBills = bills.reduce((acc, bill) => {
    const year = bill.year;
    if (!acc[year]) acc[year] = [];
    acc[year].push(bill);
    return acc;
  }, {} as Record<number, BillRecord[]>);

  const sortedYears = Object.keys(groupedBills).map(Number).sort((a, b) => b - a);

  return (
    <div className="space-y-8">
      {sortedYears.map(year => (
        <div key={year} className="space-y-4">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
            <Calendar className="w-5 h-5 text-gray-400" />
            <h2 className="text-xl font-bold text-gray-800">{year} 年度</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {groupedBills[year]
              .sort((a, b) => b.month - a.month)
              .map(bill => (
                <div key={bill.id} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-shadow group">
                  <div className="flex justify-between items-start mb-3">
                    <div className={cn(
                      "p-2 rounded-lg",
                      bill.type === 'water' ? "bg-blue-50 text-blue-600" : "bg-yellow-50 text-yellow-600"
                    )}>
                      {bill.type === 'water' ? <Droplets className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
                    </div>
                    <button
                      onClick={() => handleDelete(bill.id)}
                      className="text-gray-300 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-gray-500">{bill.month} 月份</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-gray-900">${bill.amount.toLocaleString()}</span>
                      <span className="text-xs text-gray-400 font-medium">TWD</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      使用度數: <span className="font-semibold">{bill.usage}</span> 度
                    </p>
                  </div>
                  
                  <div className="mt-3 pt-3 border-t border-gray-50 flex items-center gap-1 text-[10px] text-gray-400 truncate">
                    <FileText className="w-3 h-3" />
                    {bill.fileName}
                  </div>
                </div>
              ))}
          </div>
        </div>
      ))}
      
      {bills.length === 0 && (
        <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
          <p className="text-gray-400">尚無帳單紀錄，請上傳 PDF 檔案。</p>
        </div>
      )}
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
