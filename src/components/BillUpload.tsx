import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { processBillPDF } from '../services/geminiService';
import { db, auth } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { cn } from '../lib/utils';

export function BillUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file || !auth.currentUser) return;

    setIsUploading(true);
    setStatus(null);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64Data = (reader.result as string).split(',')[1];
          const ocrResult = await processBillPDF(base64Data);

          await addDoc(collection(db, 'bills'), {
            ...ocrResult,
            uid: auth.currentUser?.uid,
            fileName: file.name,
            uploadedAt: Date.now(),
          });

          setStatus({ type: 'success', message: `成功辨識並儲存 ${ocrResult.type === 'water' ? '水費' : '電費'} 帳單！` });
        } catch (error) {
          console.error('OCR or DB error:', error);
          setStatus({ type: 'error', message: '辨識或儲存失敗，請重試。' });
        } finally {
          setIsUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('File reading error:', error);
      setStatus({ type: 'error', message: '檔案讀取失敗。' });
      setIsUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false,
    disabled: isUploading
  });

  return (
    <div className="w-full max-w-xl mx-auto p-6">
      <div
        {...getRootProps()}
        className={cn(
          "relative border-2 border-dashed rounded-2xl p-12 transition-all duration-300 cursor-pointer flex flex-col items-center justify-center gap-4",
          isDragActive ? "border-blue-500 bg-blue-50/50" : "border-gray-200 hover:border-blue-400 hover:bg-gray-50/50",
          isUploading && "opacity-50 cursor-not-allowed"
        )}
      >
        <input {...getInputProps()} />
        
        {isUploading ? (
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
        ) : (
          <Upload className={cn("w-12 h-12 transition-colors", isDragActive ? "text-blue-500" : "text-gray-400")} />
        )}
        
        <div className="text-center">
          <p className="text-lg font-medium text-gray-700">
            {isUploading ? "正在辨識帳單內容..." : isDragActive ? "放開以開始上傳" : "點擊或拖曳 PDF 帳單至此"}
          </p>
          <p className="text-sm text-gray-500 mt-1">僅支援 PDF 格式</p>
        </div>
      </div>

      {status && (
        <div className={cn(
          "mt-4 p-4 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2",
          status.type === 'success' ? "bg-green-50 text-green-700 border border-green-100" : "bg-red-50 text-red-700 border border-red-100"
        )}>
          {status.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <p className="text-sm font-medium">{status.message}</p>
        </div>
      )}
    </div>
  );
}
