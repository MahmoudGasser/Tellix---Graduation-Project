import { useState, useRef } from "react";
import { Upload, FileText, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import mammoth from "mammoth";
import * as pdfjsLib from "pdfjs-dist";
// @ts-ignore
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

interface FileUploadCardProps {
  onUploadSuccess: (htmlContent: string) => void;
}

export default function FileUploadCard({ onUploadSuccess }: FileUploadCardProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsUploading(true);

    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const isWord = file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || file.name.toLowerCase().endsWith(".docx");

    if (!isPdf && !isWord) {
      setError("Invalid file type. Please upload .docx or .pdf");
      setIsUploading(false);
      return;
    }

    const reader = new FileReader();

    reader.onload = async (e) => {
      const arrayBuffer = e.target?.result as ArrayBuffer;
      let finalHtml = "";

      try {
        // --- LOGIC A: WORD (.docx) ---
        if (isWord) {
          const result = await mammoth.convertToHtml({ arrayBuffer });
          if (!result.value) throw new Error("Word document appears empty.");
          
          // FIX: Add a wrapper class to constrain images and handle basic spacing
          finalHtml = `
            <div class="docx-content" style="padding: 20px; font-family: sans-serif;">
              <style>
                /* Internal CSS to tame the Word content */
                .docx-content img { max-width: 100%; height: auto; border-radius: 8px; margin: 10px 0; }
                .docx-content p { margin-bottom: 0.8em; line-height: 1.6; }
                .docx-content table { width: 100%; border-collapse: collapse; }
                .docx-content td { border: 1px solid #ddd; padding: 8px; vertical-align: top; }
              </style>
              ${result.value}
            </div>`;
        } 
        
        // --- LOGIC B: PDF (.pdf) ---
        else if (isPdf) {
          try {
            const loadingTask = pdfjsLib.getDocument({ 
                data: arrayBuffer,
                cMapUrl: `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/cmaps/`,
                cMapPacked: true,
            });
            
            const pdf = await loadingTask.promise;
            let extractedHtml = "";

            for (let i = 1; i <= pdf.numPages; i++) {
              const page = await pdf.getPage(i);
              const textContent = await page.getTextContent();
              
              // Sort items by Y position (top to bottom) then X position (left to right)
              // PDF coordinates: (0,0) is bottom-left usually, but pdf.js handles viewport
              const items = textContent.items as any[];
              
              // Simple heuristic to reconstruct paragraphs
              let lastY = -1;
              let pageHtml = "";

              items.forEach((item) => {
                // transform[5] is the Y coordinate
                const currentY = item.transform[5];
                const str = item.str;

                // If the Y position changes significantly (more than 10 units), assume new line
                if (lastY !== -1 && Math.abs(currentY - lastY) > 10) {
                   pageHtml += "<br/>";
                }
                
                // Add the text
                pageHtml += str; 
                lastY = currentY;
              });

              if (pageHtml.length > 0) {
                 extractedHtml += `<div style="margin-bottom: 20px; white-space: pre-wrap;">${pageHtml}</div>`;
              }
            }

            finalHtml = `
              <div style="padding: 20px; font-family: sans-serif; line-height: 1.5;">
                <h2 style="border-bottom: 1px solid #ccc; padding-bottom: 10px; margin-bottom: 20px;">Imported PDF Content</h2>
                ${extractedHtml}
              </div>
            `;
          } catch (pdfError: any) {
            console.error("PDF Error:", pdfError);
            throw new Error(`PDF Parsing failed: ${pdfError.message}`);
          }
        }

        onUploadSuccess(finalHtml);

      } catch (err: any) {
        console.error(err);
        setError(err.message || "Failed to parse file.");
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };

    reader.readAsArrayBuffer(file);
  };

  return (
    <div 
      className={`relative bg-gray-50 rounded-2xl border-2 border-dashed p-8 text-center transition-all cursor-pointer group flex flex-col items-center justify-center min-h-[300px]
        ${isUploading ? "border-blue-400 bg-blue-50" : "border-blue-200 hover:border-blue-500 hover:bg-blue-50/50"}
        ${error ? "border-red-300 bg-red-50" : ""}
      `}
      onClick={() => !isUploading && fileInputRef.current?.click()}
    >
      <input 
        type="file" 
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden" 
        accept=".docx,.pdf"
      />

      {isUploading ? (
         <div className="flex flex-col items-center animate-in fade-in">
           <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-4" />
           <p className="text-sm font-medium text-blue-600">Reading Document...</p>
         </div>
      ) : error ? (
        <div className="flex flex-col items-center animate-in zoom-in">
           <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
             <AlertCircle className="w-8 h-8 text-red-500" />
           </div>
           <h3 className="text-lg font-semibold text-red-700 mb-2">Upload Failed</h3>
           <p className="text-sm text-red-500 mb-4 max-w-xs">{error}</p>
           <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-100">
             Try Again
           </Button>
        </div>
      ) : (
        <>
          <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
            <Upload className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Upload Your CV</h3>
          <p className="text-sm text-gray-500 mb-6 max-w-xs mx-auto">
            Upload an existing CV (PDF or Word) and we will extract the text for you.
          </p>
          <div className="flex gap-2 justify-center">
            <span className="text-xs font-medium px-2 py-1 bg-blue-100 text-blue-700 rounded">.DOCX</span>
            <span className="text-xs font-medium px-2 py-1 bg-red-100 text-red-700 rounded">.PDF</span>
          </div>
          <Button variant="outline" className="mt-6 gap-2 bg-white hover:bg-blue-50 text-blue-700 border-blue-200 pointer-events-none">
            <FileText className="w-4 h-4" />
            Choose File
          </Button>
        </>
      )}
    </div>
  );
}