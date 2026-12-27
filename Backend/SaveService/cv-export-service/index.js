// const express = require("express");
// const cors = require("cors");
// const puppeteer = require("puppeteer");
// const htmlToDocx = require("html-to-docx");

// const app = express();
// const PORT = 4000;

// // Middleware
// app.use(cors());
// app.use(express.json({ limit: "20mb" })); // important to parse large HTML

// // PDF export route
// app.post("/export/pdf", async (req, res) => {
//   try {
//     const { html, css } = req.body;
//     if (!html) return res.status(400).send("No HTML provided");

//     const browser = await puppeteer.launch({ args: ["--no-sandbox"] });
//     const page = await browser.newPage();

//     // ---> ONLY THIS BLOCK CHANGED <---
//     const fullHtml = `
//       <html>
//         <head>
//           <meta charset="utf-8">
//           <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;700&display=swap" rel="stylesheet">
          
//           <script src="https://cdn.tailwindcss.com"></script>
          
//           <style>
//             /* ADDED: print-color-adjust so background colors aren't stripped out by the PDF generator */
//             body { margin: 0; font-family: Roboto, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
//             ${css || ""}
//           </style>
//         </head>
//         <body>
//           ${html}
//         </body>
//       </html>
//     `;

//     await page.setContent(fullHtml, { waitUntil: "networkidle0" });
//     const pdfBuffer = await page.pdf({
//       format: "A4",
//       printBackground: true,
//       margin: { top: "20px", right: "20px", bottom: "20px", left: "20px" },
//     });

//     await browser.close();

//     res.set({
//       "Content-Type": "application/pdf",
//       "Content-Disposition": "attachment; filename=MyCV.pdf",
//       "Content-Length": pdfBuffer.length,
//     });

//     res.send(pdfBuffer);
//   } catch (err) {
//     console.error(err);
//     res.status(500).send("Failed to generate PDF");
//   }
// });

// // Word export route
// app.post("/export/word", async (req, res) => {
//   try {
//     const { html, css } = req.body;
//     if (!html) return res.status(400).send("No HTML provided");

//     // ---> ONLY THIS BLOCK CHANGED <---
//     const fullHtml = `
//       <html xmlns:o='urn:schemas-microsoft-com:office:office'
//             xmlns:w='urn:schemas-microsoft-com:office:word'
//             xmlns='http://www.w3.org/TR/REC-html40'>
//         <head>
//           <meta charset="utf-8" />
          
//           <script src="https://cdn.tailwindcss.com"></script>
          
//           <style>
//             body { font-family: Arial, sans-serif; }
//             ${css || ""}
//           </style>
//         </head>
//         <body>
//           ${html}
//         </body>
//       </html>
//     `;

//     const buffer = await htmlToDocx(fullHtml);

//     res.set({
//       "Content-Type":
//         "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
//       "Content-Disposition": "attachment; filename=MyCV.docx",
//       "Content-Length": buffer.length,
//     });

//     res.send(buffer);
//   } catch (err) {
//     console.error(err);
//     res.status(500).send("Failed to generate Word document");
//   }
// });

// // Health check
// app.get("/", (req, res) => res.send("CV Export Service running"));

// // Start server
// app.listen(PORT, () =>
//   console.log(`CV Export Service running on http://localhost:${PORT}`)
// );
////////////////////////////////////////////////////////////////////////////////////////
// const express = require("express");
// const cors = require("cors");
// const puppeteer = require("puppeteer");
// const htmlToDocx = require("html-to-docx");

// const app = express();
// const PORT = 4000;

// // Middleware
// app.use(cors());
// app.use(express.json({ limit: "50mb" })); // Increased limit for large GrapesJS payloads

// // PDF export route
// app.post("/export/pdf", async (req, res) => {
//   try {
//     const { html, css } = req.body;
//     if (!html) return res.status(400).send("No HTML provided");

//     const browser = await puppeteer.launch({ 
//       args: ["--no-sandbox", "--disable-setuid-sandbox"] 
//     });
//     const page = await browser.newPage();

//     // Set viewport to match A4 proportions at standard DPI
//     await page.setViewport({ width: 794, height: 1123 });

//     const fullHtml = `
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <meta charset="utf-8">
//           <style>
//             /* 1. THE NUCLEAR RESET: Kill all browser and GrapesJS default gaps */
//             * { 
//               margin: 0 !important; 
//               padding: 0 !important; 
//               box-sizing: border-box !important; 
//             }
            
//             html, body {
//               width: 210mm;
//               height: 100%;
//               overflow: hidden;
//               background-color: white;
//               -webkit-print-color-adjust: exact;
//               print-color-adjust: exact;
//             }

//             @page {
//               size: A4;
//               margin: 0 !important;
//             }

//             /* 2. THE WRAPPER: Forces content to the absolute edge */
//            /* Update this specific block in your backend fullHtml string */

//             .pdf-page-wrapper {
//               position: absolute;
//               top: 0;
//               left: 0;
//               width: 210mm;
//               min-height: 297mm;
//               background-color: white; /* Or your CV background color */
              
//               /* ADD THIS LINE: This keeps the text from touching the edge */
//               padding: 15mm !important; 
// }
//             /* 3. GRAPESJS SPECIFIC OVERRIDES */
//             #gjs, .gjs-cv-canvas, [data-gjs-type="wrapper"] {
//               width: 100% !important;
//               max-width: 100% !important;
//               margin: 0 !important;
//               padding: 0 !important;
//             }

//             ${css || ""}
//           </style>
//         </head>
//         <body>
//           <div class="pdf-page-wrapper">
//             ${html}
//           </div>
//         </body>
//       </html>
//     `;

//     await page.setContent(fullHtml, { waitUntil: "networkidle0" });
    
//     const pdfBuffer = await page.pdf({
//       printBackground: true,
//       width: '210mm',
//       height: '297mm',
//       margin: { top: 0, right: 0, bottom: 0, left: 0 },
//       displayHeaderFooter: false,
//       preferCSSPageSize: true
//     });

//     await browser.close();

//     res.set({
//       "Content-Type": "application/pdf",
//       "Content-Disposition": "attachment; filename=MyCV.pdf",
//     });

//     res.send(pdfBuffer);
//   } catch (err) {
//     console.error(err);
//     res.status(500).send("Failed to generate PDF");
//   }
// });

// // Word export route
// app.post("/export/word", async (req, res) => {
//   try {
//     const { html, css } = req.body;
    
//     // Minimal wrapper for Word
//     const fullHtml = `
//       <html>
//         <head>
//           <style>
//             body { margin: 0; padding: 0; }
//             ${css || ""}
//           </style>
//         </head>
//         <body>${html}</body>
//       </html>
//     `;

//     const docxOptions = {
//       margin: { top: 0, right: 0, bottom: 0, left: 0 },
//     };

//     const buffer = await htmlToDocx(fullHtml, null, docxOptions);

//     res.set({
//       "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
//       "Content-Disposition": "attachment; filename=MyCV.docx",
//     });

//     res.send(buffer);
//   } catch (err) {
//     console.error(err);
//     res.status(500).send("Failed to generate Word document");
//   }
// });

// // Health check
// app.get("/", (req, res) => res.send("CV Export Service is Online"));

// // Start server
// app.listen(PORT, () =>
//   console.log(`🚀 Server running on http://localhost:${PORT}`)
// );
// const express = require("express");
// const cors = require("cors");
// const puppeteer = require("puppeteer");
// const htmlToDocx = require("html-to-docx");

// const app = express();
// const PORT = 4000;

// app.use(cors());
// app.use(express.json({ limit: "50mb" }));

// // ==================== PDF EXPORT ====================
// app.post("/export/pdf", async (req, res) => {
//   try {
//     const { html, css } = req.body;

//     if (!html) {
//       return res.status(400).send("No HTML provided");
//     }

//     const browser = await puppeteer.launch({
//       args: ["--no-sandbox", "--disable-setuid-sandbox"],
//     });

//     const page = await browser.newPage();

//     // 🔥 CLEAN HTML (NO EXTRA WRAPPERS)
//     const fullHtml = `
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <meta charset="utf-8" />
//           <style>
//             * {
//               box-sizing: border-box;
//             }

//             html, body {
//               margin: 0;
//               padding: 0;
//               background: white;
//             }

//             @page {
//               size: A4;
//               margin: 0;
//             }

//             /* 🎯 MAIN CV CONTAINER ONLY */
//             .cv-paper-container {
//               width: 210mm;
//               min-height: 297mm;
//               margin: 0 auto;
//               background: white;
//               box-shadow: none !important;
//             }

//             /* 🚫 Remove any editor UI junk */
//             body > *:not(.cv-paper-container) {
//               display: none;
//             }

//             /* Prevent overflow issues */
//             .cv-paper-container * {
//               max-width: 100%;
//             }

//             ${css || ""}
//           </style>
//         </head>
//         <body>
//           ${html}
//         </body>
//       </html>
//     `;

//     await page.setContent(fullHtml, {
//       waitUntil: "networkidle0",
//     });

//     // 🧠 Let Puppeteer handle A4 properly
//     const pdfBuffer = await page.pdf({
//       format: "A4",
//       printBackground: true,
//       margin: {
//         top: 0,
//         right: 0,
//         bottom: 0,
//         left: 0,
//       },
//     });

//     await browser.close();

//     res.set({
//       "Content-Type": "application/pdf",
//       "Content-Disposition": "attachment; filename=MyCV.pdf",
//     });

//     res.send(pdfBuffer);
//   } catch (err) {
//     console.error(err);
//     res.status(500).send("Failed to generate PDF");
//   }
// });

// // ==================== WORD EXPORT ====================
// app.post("/export/word", async (req, res) => {
//   try {
//     const { html, css } = req.body;

//     const fullHtml = `
//       <html>
//         <head>
//           <style>
//             body {
//               margin: 0;
//               padding: 0;
//             }

//             ${css || ""}
//           </style>
//         </head>
//         <body>
//           ${html}
//         </body>
//       </html>
//     `;

//     const buffer = await htmlToDocx(fullHtml, null, {
//       margin: { top: 0, right: 0, bottom: 0, left: 0 },
//     });

//     res.set({
//       "Content-Type":
//         "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
//       "Content-Disposition": "attachment; filename=MyCV.docx",
//     });

//     res.send(buffer);
//   } catch (err) {
//     console.error(err);
//     res.status(500).send("Failed to generate Word document");
//   }
// });

// // ==================== HEALTH CHECK ====================
// app.get("/", (req, res) => {
//   res.send("CV Export Service is running 🚀");
// });

// // ==================== START SERVER ====================
// app.listen(PORT, () => {
//   console.log(`🚀 Server running on http://localhost:${PORT}`);
// });
const express = require("express");
const cors = require("cors");
const puppeteer = require("puppeteer");
const htmlToDocx = require("html-to-docx");

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json({ limit: "50mb" }));

// ==================== PDF EXPORT ====================
app.post("/export/pdf", async (req, res) => {
  try {
    const { html, css } = req.body;

    if (!html) {
      return res.status(400).send("No HTML provided");
    }

    // ✅ STEP 1: Normalize wrapper (CRITICAL FIX)
    let safeHtml = html;

    if (!html.includes("cv-paper-container")) {
      safeHtml = `<div class="cv-paper-container">${html}</div>`;
    }

    const browser = await puppeteer.launch({
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();

    // ✅ STEP 2: Clean, conflict-free HTML
    const fullHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <style>
            * {
              box-sizing: border-box;
            }

            html, body {
              margin: 0;
              padding: 0;
              background: white;
            }

            @page {
              size: A4;
              margin: 0;
            }

            /* 🎯 SINGLE SOURCE OF TRUTH */
            .cv-paper-container {
              width: 210mm;
              min-height: 297mm;
              margin: 0 auto;
              background: white;
              box-shadow: none !important;
            }

            /* Prevent overflow / layout breaking */
            .cv-paper-container * {
              max-width: 100%;
            }

            /* 🧠 VERY IMPORTANT: remove dark editor background if leaked */
            body {
              background: white !important;
            }

            ${css || ""}
          </style>
        </head>
        <body>
          ${safeHtml}
        </body>
      </html>
    `;

    await page.setContent(fullHtml, {
      waitUntil: "networkidle0",
    });

    // ✅ STEP 3: Stable PDF generation
    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
      },
    });

    await browser.close();

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=MyCV.pdf",
    });

    res.send(pdfBuffer);
  } catch (err) {
    console.error("PDF ERROR:", err);
    res.status(500).send("Failed to generate PDF");
  }
});

// ==================== WORD EXPORT ====================
app.post("/export/word", async (req, res) => {
  try {
    const { html, css } = req.body;

    let safeHtml = html;

    // Same normalization for Word
    if (!html.includes("cv-paper-container")) {
      safeHtml = `<div class="cv-paper-container">${html}</div>`;
    }

    const fullHtml = `
      <html>
        <head>
          <style>
            body {
              margin: 0;
              padding: 0;
            }

            .cv-paper-container {
              width: 100%;
            }

            ${css || ""}
          </style>
        </head>
        <body>
          ${safeHtml}
        </body>
      </html>
    `;

    const buffer = await htmlToDocx(fullHtml, null, {
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });

    res.set({
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": "attachment; filename=MyCV.docx",
    });

    res.send(buffer);
  } catch (err) {
    console.error("WORD ERROR:", err);
    res.status(500).send("Failed to generate Word document");
  }
});

// ==================== HEALTH CHECK ====================
app.get("/", (req, res) => {
  res.send("CV Export Service is running 🚀");
});

// ==================== START SERVER ====================
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});