// // CVEditor2.jsx
// import React, { useEffect, useState, useRef } from "react";
// import { useParams, useSearchParams, useNavigate } from "react-router-dom"; 
// import grapesjs from "grapesjs";
// import "grapesjs/dist/css/grapes.min.css";
// import webpagePlugin from "grapesjs-preset-webpage"; 
// import "../styles/CVEditor.css";
// import { saveAs } from "file-saver";
// import { getTemplateById, saveCv, getUserCvById } from "../services/cvTemplateService";

// export default function CVEditor({ templateId: propId }) {
//   const [editor, setEditor] = useState(null);
//   const [template, setTemplate] = useState(null);
//   const isLoadedRef = useRef(false);
//   const { id: routeId } = useParams();
//   const activeId = propId || routeId;

//   const [searchParams] = useSearchParams();
//   const editCvId = searchParams.get("cvId"); 
//   const isExistingCv = !!editCvId; 
  
//   const [userCvId, setUserCvId] = useState(isExistingCv ? Number(editCvId) : 0);
//   const [activeTemplateId, setActiveTemplateId] = useState(!isNaN(activeId) ? Number(activeId) : 0);

//   const [showDownloadModal, setShowDownloadModal] = useState(false);
//   const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
//   const navigate = useNavigate();

//   useEffect(() => {
//     const loadInitialData = async () => {
//       if (activeId === "import") {
//         const importedHtml = sessionStorage.getItem("importedCvContent");
//         if (importedHtml) {
//           setTemplate({ id: "imported", htmlContent: importedHtml, jsonContent: null });
//         }
//         return;
//       }

//       if (activeId === "blank" && !isExistingCv) {
//         setTemplate({ htmlContent: '<div style="text-align:center; padding-top: 40px;"><h1>Start building your CV</h1><p>Drag elements from the right</p></div>' });
//         return;
//       }

//       if (isExistingCv) {
//         try {
//           const savedCvData = await getUserCvById(userCvId);
//           if (savedCvData) {
//             setActiveTemplateId(savedCvData.templateId || savedCvData.TemplateId || 0);
//             setTemplate({ 
//               jsonContent: savedCvData.jsonContent || savedCvData.JsonContent,
//               htmlContent: "" 
//             });
//           }
//         } catch (err) {
//           console.error("Failed to load user CV:", err);
//         }
//       } else if (activeId) {
//         try {
//           const data = await getTemplateById(activeId);
//           setTemplate(data);
//         } catch (err) {
//           console.error("Failed to load template:", err);
//         }
//       }
//     };
    
//     loadInitialData();
//   }, [activeId, isExistingCv, userCvId]);

//   useEffect(() => {
//     if (isLoadedRef.current) return;
//     isLoadedRef.current = true;

//     const editorInstance = grapesjs.init({
//       container: "#gjs",
//       height: "100%",
//       width: "100%",
//       fromElement: false, 
//       storageManager: false, 
//       avoidInlineStyle: false, 
//       forceClass: false,       

//       panels: { defaults: [] },
//       plugins: [webpagePlugin], 
//       pluginsOpts: {
//         [webpagePlugin]: {
//           panels: false,
//           textEditor: {
//             buttons: [
//               { id: 'bold', label: '<b>B</b>', command: 'bold' },
//               { id: 'italic', label: '<i>I</i>', command: 'italic' },
//               { id: 'underline', label: '<u>U</u>', command: 'underline' },
//               { id: 'strikethrough', label: '<s>S</s>', command: 'strikethrough' },
//               { id: 'link', label: '🔗', command: 'link' },
//               { id: 'unlink', label: '❌', command: 'unlink' },
//             ]
//           }
//         }
//       },
//       assetManager: {
//         upload: false,
//         embedAsBase64: true,
//         autoAdd: true,
//         dropzone: 1,
//         openAssetsOnDrop: 0,
//       },
//       canvas: {
//         styles: [
//           "https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;700&family=Open+Sans:wght@300;400;700&family=Lato:wght@300;400;700&family=Montserrat:wght@300;400;700&family=Merriweather:wght@300;400;700&family=Playfair+Display:wght@400;700&display=swap",
//           "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css",
//           `
//           /* --- THE EXPORTABLE A4 STYLES --- */
//           /* These apply strictly to the exported document logic */
//           body { 
//             background-color: #ffffff !important; 
//             width: 210mm !important; 
//             min-height: 297mm !important; 
//             padding: 20mm !important; 
//             box-sizing: border-box !important;
//             color: #333 !important;
//           }

//           body::before, body::after {
//             content: "";
//             display: table;
//           }

//           /* Neutralize legacy template wrappers */
//           .cv-paper-container, .imported-cv-wrapper {
//             width: 100% !important; max-width: 100% !important; min-height: auto !important;
//             padding: 0 !important; margin: 0 !important; background: transparent !important; box-shadow: none !important;
//           }

//           /* Typography */
//           h1 { font-size: 26pt !important; font-weight: 700 !important; border-bottom: 2px solid #333 !important; padding-bottom: 10px !important; margin-top: 0 !important; }
//           h2 { font-size: 16pt !important; font-weight: 700 !important; margin-top: 20px !important; border-bottom: 1px solid #eee !important; color: #2c3e50 !important; }
//           p { font-size: 11pt !important; margin-bottom: 8px !important; }
//           b, strong { font-weight: 700 !important; }
//           ul { padding-left: 20px !important; margin-bottom: 15px !important; }
//           li { margin-bottom: 5px !important; }
//           `
//         ],
//       },
//       blockManager: { appendTo: "#blocks" },
//       traitManager: { appendTo: "#trait-manager" },
//       styleManager: {
//         appendTo: "#style-manager",
//         sectors: [{
//           name: 'Quick Tools',
//           open: true,
//           properties: [
//             { property: 'font-family', name: 'Font Type', type: 'select', defaults: 'Roboto, sans-serif', options: [{ value: 'Roboto, sans-serif', name: 'Roboto' }, { value: 'Open Sans, sans-serif', name: 'Open Sans' }, { value: 'Lato, sans-serif', name: 'Lato' }, { value: 'Montserrat, sans-serif', name: 'Montserrat' }, { value: 'Arial, Helvetica, sans-serif', name: 'Arial' }, { value: 'Verdana, Geneva, sans-serif', name: 'Verdana' }, { value: 'Merriweather, serif', name: 'Merriweather' }, { value: 'Playfair Display, serif', name: 'Playfair Display' }, { value: 'Times New Roman, serif', name: 'Times New Roman' }, { value: 'Courier New, monospace', name: 'Courier' }] },
//             { property: 'font-size', name: 'Text Size', type: 'select', defaults: '16px', options: [{ value: '10px', name: '10px' }, { value: '12px', name: '12px' }, { value: '14px', name: '14px' }, { value: '16px', name: '16px' }, { value: '18px', name: '18px' }, { value: '20px', name: '20px' }, { value: '24px', name: '24px' }, { value: '32px', name: '32px' }, { value: '48px', name: '48px' }] },
//             { property: 'font-weight', name: 'Bold', type: 'checkbox', valueTrue: 'bold', valueFalse: 'normal' },
//             { property: 'font-style', name: 'Italic', type: 'checkbox', valueTrue: 'italic', valueFalse: 'normal' },
//             { property: 'list-style-type', name: 'List Style', type: 'select', defaults: 'disc', options: [{ value: 'disc', name: 'Disc (●)' }, { value: 'circle', name: 'Circle (○)' }, { value: 'square', name: 'Square (■)' }, { value: 'decimal', name: 'Numbers (1, 2, 3)' }, { value: 'lower-alpha', name: 'Letters (a, b, c)' }, { value: 'none', name: 'None' }] },
//             { 
//               property: 'text-align', 
//               name: 'Alignment', 
//               type: 'radio', 
//               defaults: 'left', 
//               list: [
//                 { value: 'left', title: 'Left', className: 'fa fa-align-left' }, 
//                 { value: 'center', title: 'Center', className: 'fa fa-align-center' }, 
//                 { value: 'right', title: 'Right', className: 'fa fa-align-right' }, 
//                 { value: 'justify', title: 'Justify', className: 'fa fa-align-justify' }
//               ] 
//             },
//             { property: 'color', name: 'Text Color', type: 'color', full: true },
//             { property: 'background-color', name: 'Background', type: 'color', full: true },
//             { 
//                 property: 'border-style', 
//                 name: 'Outline Type', 
//                 type: 'select', 
//                 defaults: 'solid', 
//                 options: [
//                     {value: 'none', name: 'No Outline'}, 
//                     {value: 'solid', name: 'Solid'}, 
//                     {value: 'dashed', name: 'Dashed'}, 
//                     {value: 'dotted', name: 'Dotted'}
//                 ] 
//             },
//             {
//                 property: 'border-width',
//                 type: 'composite',
//                 name: 'Outline Position (px)',
//                 properties: [
//                     { property: 'border-top-width', name: 'Top', type: 'integer', defaults: '0' },
//                     { property: 'border-right-width', name: 'Right', type: 'integer', defaults: '0' },
//                     { property: 'border-bottom-width', name: 'Bottom', type: 'integer', defaults: '0' },
//                     { property: 'border-left-width', name: 'Left', type: 'integer', defaults: '0' }
//                 ]
//             },
//             { property: 'padding', name: 'Padding', type: 'integer' },
//             { property: 'margin', name: 'Margin', type: 'integer' },
//             { property: 'border-radius', name: 'Round Corners', type: 'integer' },
//           ]
//         }]
//       },
//     });

//     editorInstance.on('load', () => {
//       const doc = editorInstance.Canvas.getDocument();
//       const style = doc.createElement('style');
//       style.id = 'editor-ui-theme-injection';
//       style.innerHTML = `
//         html {
//           background-color: #e8edf5 !important; /* The Grey Desk */
//           min-height: 100%;
//           padding-bottom: 40px !important; /* Buffer for bottom scroll */
//           box-sizing: border-box !important;
//           /* NATIVE IFRAME SCROLL: This entirely eliminates the lag and coordinate bugs */
//           overflow-y: auto !important; 
//           overflow-x: hidden !important;
//         }
//         body { 
//           margin: 40px auto 0 auto !important; /* Creates 40px gap at top and centers the A4 horizontally */
//           box-shadow: 0 8px 30px rgba(0,0,0,0.12) !important;
//           position: relative !important;
//         }
//         /* Match scrollbar to the UI */
//         ::-webkit-scrollbar { width: 8px; }
//         ::-webkit-scrollbar-track { background: transparent; }
//         ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
//       `;
//       doc.head.appendChild(style);
//     });

//     editorInstance.Commands.add("cmd-undo", { run: (ed) => ed.UndoManager.undo() });
//     editorInstance.Commands.add("cmd-redo", { run: (ed) => ed.UndoManager.redo() });
//     editorInstance.Commands.add("cmd-clear", { run: (ed) => ed.DomComponents.clear() });

//     editorInstance.DomComponents.addType('smart-list', {
//       model: {
//         defaults: {
//           tagName: 'div',
//           droppable: false,
//           attributes: { class: 'smart-list-wrapper' },
//           style: { 'padding': '10px', 'list-style-type': 'disc' },
//           traits: [{ type: 'number', name: 'item_count', label: 'Item Count', min: 1, max: 20, default: 3, changeProp: 1 }],
//           item_count: 3
//         },
//         init() {
//           this.on('change:item_count', this.updateList);
//           this.updateList();
//         },
//         updateList() {
//           const count = this.get('item_count');
//           let listItems = '';
//           for (let i = 0; i < count; i++) { listItems += `<li>List item ${i + 1}</li>`; }
//           this.components(`<ul style="margin: 0; padding-left: 20px; list-style: inherit;">${listItems}</ul>`);
//         }
//       },
//     });

//     editorInstance.BlockManager.add("text-block", { 
//       label: "Text Area", 
//       media: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>`,
//       content: '<div style="padding: 10px;">Type here...</div>'
//     });
    
//     editorInstance.BlockManager.add("column-split", { 
//       label: "2 Columns", 
//       media: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="12" y1="3" x2="12" y2="21"/></svg>`,
//       content: `<div style="display: flex; gap: 10px;"><div style="flex: 1; border: 1px dashed #ccc; padding: 10px;">Left</div><div style="flex: 1; border: 1px dashed #ccc; padding: 10px;">Right</div></div>` 
//     });
    
//     editorInstance.BlockManager.add("heading-block", { 
//       label: "Heading", 
//       media: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M4 6v12M20 6v12"/></svg>`,
//       content: '<h2>Heading Title</h2>'
//     });
    
//     editorInstance.BlockManager.add("link-block", { 
//       label: "Link / Button", 
//       media: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
//       content: `<a href="#" style="display:inline-block; padding: 8px 15px; background-color: #007bff; color: white; border-radius: 4px; text-decoration: none;">Button</a>` 
//     });
    
//     editorInstance.BlockManager.add("image-block", { 
//       label: "Image", 
//       media: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
//       content: { type: "image", style: { maxWidth: "100%", height: "auto" } }
//     });
    
//     editorInstance.BlockManager.add("smart-list-block", { 
//       label: "Smart List", 
//       media: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
//       content: { type: 'smart-list' } 
//     });
    
//     editorInstance.BlockManager.add("divider-block", { 
//       label: "Line Divider", 
//       media: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
//       content: `<div style="padding: 10px 0;"><hr style="border: 0; border-top: 1px solid #000; opacity: 0.3;" /></div>` 
//     });
    
//     editorInstance.BlockManager.add("skill-bar", { 
//       label: "Skill Bar", 
//       media: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="10" width="20" height="4" rx="2"/><rect x="2" y="10" width="12" height="4" rx="2" fill="currentColor"/></svg>`,
//       content: `<div style="padding: 10px 0;"><div style="font-weight: bold;">Skill Name</div><div style="background: #eee; height: 10px; width: 100%;"><div style="background: #007bff; height: 100%; width: 75%;"></div></div></div>` 
//     });

//     setEditor(editorInstance);

//     return () => {
//       if (editorInstance) {
//         editorInstance.destroy();
//         isLoadedRef.current = false;
//       }
//     };
//   }, []);

//   useEffect(() => {
//     if (!editor || !template) return;

//     const timer = setTimeout(() => {
//       editor.UndoManager.stop();
//       editor.DomComponents.getComponents().reset(); 
//       editor.CssComposer.getAll().reset();
      
//       let loaded = false;
//       if (activeId === "import" && template.htmlContent) {
//         editor.setComponents(template.htmlContent);
//         loaded = true;
//       } 
//       else if (template.jsonContent) {
//         try {
//           const projectData = typeof template.jsonContent === "string" ? JSON.parse(template.jsonContent) : template.jsonContent;
//           editor.loadProjectData(projectData);
//           loaded = true;
//         } catch (e) { }
//       }

//       if (!loaded) {
//         editor.setComponents(template.htmlContent || '');
//         editor.setStyle(template.cssContent || "");
//       }

//       editor.UndoManager.start();
//       editor.UndoManager.clear(); 
//       editor.refresh();
//     }, 150); 

//     return () => clearTimeout(timer);
//   }, [editor, template, activeId]);

//   const downloadJSON = (json) => {
//     const blob = new Blob([json], { type: "application/json" });
//     saveAs(blob, "MyCV.json");
//   };

//   const downloadFromNode = async (format) => {
//     if (!editor) return;
//     const html = editor.getHtml();
//     const css = editor.getCss();
//     const url = format === "pdf" ? "http://localhost:4000/export/pdf" : "http://localhost:4000/export/word";

//     try {
//       const res = await fetch(url, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ html, css }),
//       });
//       if (!res.ok) throw new Error("Failed");
//       const blob = await res.blob();
//       saveAs(blob, `MyCV.${format === "pdf" ? "pdf" : "docx"}`);
//     } catch (err) {
//       alert("Backend export failed. Ensure your Node server is running on port 4000.");
//     }
//   };

//   const handleSaveOnly = async () => {
//     if (!editor || !template) return;

//     const json = JSON.stringify(editor.getProjectData());

//     try {
//       const savedData = await saveCv({
//         id: userCvId, 
//         templateId: activeTemplateId,
//         jsonContent: json,
//         atsScore: 0,
//         previewImageUrl: null
//       });

//       if (savedData && (savedData.id || savedData.Id)) {
//          setUserCvId(savedData.id || savedData.Id); 
//       }

//       alert("Saved successfully!");
//     } catch (err) {
//       console.error(err);
//       alert("Save failed.");
//     }
//   };

//   const handleDownloadOnly = async (format) => {
//     if (!editor) return;

//     const json = JSON.stringify(editor.getProjectData());

//     if (format === "json") {
//       downloadJSON(json);
//     } else {
//       await downloadFromNode(format);
//     }
//   };

//   const runCmd = (cmd) => editor?.runCommand(cmd);

//   return (
//     <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "#f8fafc", overflow: "hidden" }}>

//       <header style={{
//         display: "flex", alignItems: "center", justifyContent: "space-between",
//         height: "64px", padding: "0 24px",
//         background: "white", borderBottom: "1px solid #e5e7eb",
//         zIndex: 50, flexShrink: 0,
//       }}>

//         <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
//           <button
//             onClick={() => navigate("/build-cv")}
//             style={{
//               display: "flex", alignItems: "center", gap: "6px",
//               padding: "8px", borderRadius: "8px",
//               background: "transparent", border: "none",
//               color: "#4b5563", fontSize: "14px", fontWeight: 500,
//               cursor: "pointer", transition: "background 0.15s, color 0.15s",
//               fontFamily: "inherit",
//             }}
//             onMouseEnter={e => { e.currentTarget.style.background = "#f3f4f6"; e.currentTarget.style.color = "#111827"; }}
//             onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#4b5563"; }}
//           >
//             <i className="fa fa-arrow-left" style={{ fontSize: "12px" }}></i>
//           </button>

//           <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
//             <div style={{
//               width: "32px", height: "32px", borderRadius: "8px",
//               background: "#1e3a8a",
//               display: "flex", alignItems: "center", justifyContent: "center",
//               flexShrink: 0,
//             }}>
//               <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                 <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
//                 <path d="M5 3v4"/><path d="M19 17v4"/>
//                 <path d="M3 5h4"/><path d="M17 19h4"/>
//               </svg>
//             </div>
//             <span style={{ fontSize: "18px", fontWeight: 700, color: "#111827", letterSpacing: "-0.01em" }}>
//               Tellix
//             </span>
//           </div>

//           <div style={{ width: "1px", height: "20px", background: "#e5e7eb" }}></div>

//           <div style={{
//             display: "flex", alignItems: "center", gap: "6px",
//             background: "#eff6ff",
//             border: "1px solid #bfdbfe",
//             borderRadius: "8px",
//             padding: "4px 10px",
//           }}>
//             <i className="fa fa-file-text" style={{ fontSize: "11px", color: "#1e3a8a" }}></i>
//             <span style={{
//               fontSize: "13px", fontWeight: 700, color: "#1e3a8a",
//               letterSpacing: "0.01em",
//               fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
//             }}>
//               CV Editor
//             </span>
//           </div>
//         </div>

//         <div style={{ display: "flex", alignItems: "center", gap: "2px" }}>
//           {[
//             { cmd: "cmd-undo",  icon: "fa-undo",  title: "Undo"  },
//             { cmd: "cmd-redo",  icon: "fa-repeat", title: "Redo" },
//             { cmd: "cmd-clear", icon: "fa-trash",  title: "Clear canvas" },
//           ].map(({ cmd, icon, title }) => (
//             <button
//               key={cmd}
//               title={title}
//               onClick={() => runCmd(cmd)}
//               style={{
//                 display: "flex", alignItems: "center", justifyContent: "center",
//                 width: "36px", height: "36px", borderRadius: "8px",
//                 background: "transparent", border: "none",
//                 color: "#374151", cursor: "pointer", transition: "background 0.15s",
//                 fontFamily: "inherit",
//               }}
//               onMouseEnter={e => { e.currentTarget.style.background = "#f3f4f6"; }}
//               onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
//             >
//               <i className={`fa ${icon}`} style={{ fontSize: "14px" }}></i>
//             </button>
//           ))}
//         </div>

//         <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
//           <button
//             onClick={() => {
//               setIsSidebarOpen(!isSidebarOpen);
//               setTimeout(() => editor?.refresh(), 50); 
//             }}
//             style={{
//               display: "flex", alignItems: "center", gap: "8px",
//               padding: "8px 12px", borderRadius: "8px",
//               background: isSidebarOpen ? "#eff6ff" : "transparent", 
//               border: "none",
//               color: isSidebarOpen ? "#1e3a8a" : "#374151", fontWeight: 500, fontSize: "14px",
//               cursor: "pointer", transition: "all 0.15s",
//               fontFamily: "inherit",
//               marginRight: "8px"
//             }}
//             title={isSidebarOpen ? "Hide Tools" : "Show Tools"}
//             onMouseEnter={e => { if(!isSidebarOpen) e.currentTarget.style.background = "#f3f4f6"; }}
//             onMouseLeave={e => { if(!isSidebarOpen) e.currentTarget.style.background = "transparent"; }}
//           >
//             <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//               <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
//               <line x1="15" y1="3" x2="15" y2="21"></line>
//             </svg>
//             <span>Tools</span>
//           </button>

//           <button
//             onClick={handleSaveOnly}
//             style={{
//               display: "flex", alignItems: "center", gap: "8px",
//               padding: "8px 12px", borderRadius: "8px",
//               background: "transparent", border: "none",
//               color: "#374151", fontWeight: 500, fontSize: "14px",
//               cursor: "pointer", transition: "background 0.15s",
//               fontFamily: "inherit",
//             }}
//             onMouseEnter={e => { e.currentTarget.style.background = "#f3f4f6"; }}
//             onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
//           >
//             <i className="fa fa-save" style={{ fontSize: "14px" }}></i>
//             <span>Save</span>
//           </button>

//           <button
//             onClick={() => setShowDownloadModal(true)}
//             style={{
//               display: "flex", alignItems: "center", gap: "8px",
//               padding: "8px 16px", borderRadius: "8px",
//               background: "#1e3a8a", border: "none",
//               color: "white", fontWeight: 500, fontSize: "14px",
//               cursor: "pointer", transition: "background 0.15s",
//               fontFamily: "inherit",
//             }}
//             onMouseEnter={e => { e.currentTarget.style.background = "#1e40af"; }}
//             onMouseLeave={e => { e.currentTarget.style.background = "#1e3a8a"; }}
//           >
//             <i className="fa fa-download" style={{ fontSize: "14px" }}></i>
//             <span>Download</span>
//           </button>
//         </div>
//       </header>

//       <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

//         <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
//           <div id="gjs" style={{ height: "100%", width: "100%" }}></div>
//         </div>

//         <aside style={{
//           width: "268px", 
//           flexShrink: 0,
//           background: "white",
//           borderLeft: "1px solid #e2e8f0",
//           display: isSidebarOpen ? "flex" : "none",
//           flexDirection: "column", overflowY: "auto",
//           boxShadow: "-2px 0 12px rgba(0,0,0,0.04)",
//         }}>

//           <div style={{ borderBottom: "1px solid #f1f5f9" }}>
//             <div style={{
//               display: "flex", alignItems: "center", gap: "12px",
//               padding: "16px 20px",
//               background: "white",
//               borderBottom: "1px solid #e2e8f0",
//             }}>
//               <div style={{
//                 width: "30px", height: "30px", borderRadius: "8px",
//                 background: "#eff6ff", border: "1px solid #dbeafe",
//                 display: "flex", alignItems: "center", justifyContent: "center",
//               }}>
//                 <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
//                   <rect x="3" y="3" width="7" height="7" rx="1"></rect>
//                   <rect x="14" y="3" width="7" height="7" rx="1"></rect>
//                   <rect x="14" y="14" width="7" height="7" rx="1"></rect>
//                   <rect x="3" y="14" width="7" height="7" rx="1"></rect>
//                 </svg>
//               </div>
//               <span style={{ fontSize: "12px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em" }}>
//                 Add Elements
//               </span>
//             </div>
//             <div id="blocks" style={{ background: "#f8fafc" }}></div>
//           </div>

//           <div style={{ borderBottom: "1px solid #f1f5f9" }}>
//             <div style={{
//               display: "flex", alignItems: "center", gap: "12px",
//               padding: "16px 20px",
//               background: "white",
//               borderBottom: "1px solid #e2e8f0",
//             }}>
//               <div style={{
//                 width: "30px", height: "30px", borderRadius: "8px",
//                 background: "#faf5ff", border: "1px solid #f3e8ff",
//                 display: "flex", alignItems: "center", justifyContent: "center",
//               }}>
//                 <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9333ea" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
//                   <line x1="4" y1="21" x2="4" y2="14"></line>
//                   <line x1="4" y1="10" x2="4" y2="3"></line>
//                   <line x1="12" y1="21" x2="12" y2="12"></line>
//                   <line x1="12" y1="8" x2="12" y2="3"></line>
//                   <line x1="20" y1="21" x2="20" y2="16"></line>
//                   <line x1="20" y1="12" x2="20" y2="3"></line>
//                   <line x1="1" y1="14" x2="7" y2="14"></line>
//                   <line x1="9" y1="8" x2="15" y2="8"></line>
//                   <line x1="17" y1="16" x2="23" y2="16"></line>
//                 </svg>
//               </div>
//               <span style={{ fontSize: "12px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em" }}>
//                 Item Settings
//               </span>
//             </div>
//             <div id="trait-manager" style={{ padding: "8px 12px 12px", background: "white" }}></div>
//           </div>

//           <div>
//             <div style={{
//               display: "flex", alignItems: "center", gap: "12px",
//               padding: "16px 20px",
//               background: "white",
//               borderBottom: "1px solid #e2e8f0",
//             }}>
//               <div style={{
//                 width: "30px", height: "30px", borderRadius: "8px",
//                 background: "#f0fdf4", border: "1px solid #dcfce7",
//                 display: "flex", alignItems: "center", justifyContent: "center",
//               }}>
//                 <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
//                   <path d="m9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"></path>
//                   <path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"></path>
//                 </svg>
//               </div>
//               <span style={{ fontSize: "12px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em" }}>
//                 Edit Style
//               </span>
//             </div>
//             <div id="style-manager" style={{ background: "white" }}></div>
//           </div>
//         </aside>
//       </div>

//       {showDownloadModal && (
//         <div style={{
//           position: "fixed", inset: 0, zIndex: 100,
//           background: "rgba(15,23,42,0.5)", backdropFilter: "blur(4px)",
//           display: "flex", alignItems: "center", justifyContent: "center",
//         }}
//           onClick={(e) => { if (e.target === e.currentTarget) setShowDownloadModal(false); }}
//         >
//           <div style={{
//             background: "white", borderRadius: "20px",
//             width: "360px", boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
//             overflow: "hidden", animation: "fadeInUp 0.2s ease",
//           }}>
//             <div style={{
//               padding: "20px 24px 16px",
//               borderBottom: "1px solid #f1f5f9",
//               display: "flex", alignItems: "center", justifyContent: "space-between",
//             }}>
//               <div>
//                 <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: "#1e293b" }}>
//                   Export Your CV
//                 </h3>
//                 <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#94a3b8" }}>
//                   Choose a format to download
//                 </p>
//               </div>
//               <button
//                 onClick={() => setShowDownloadModal(false)}
//                 style={{
//                   width: "32px", height: "32px", borderRadius: "8px",
//                   background: "#f1f5f9", border: "none",
//                   color: "#64748b", fontSize: "16px", cursor: "pointer",
//                   display: "flex", alignItems: "center", justifyContent: "center",
//                   transition: "all 0.15s",
//                 }}
//                 onMouseEnter={e => { e.currentTarget.style.background = "#e2e8f0"; }}
//                 onMouseLeave={e => { e.currentTarget.style.background = "#f1f5f9"; }}
//               >
//                 &times;
//               </button>
//             </div>

//             <div style={{ padding: "16px 24px 20px", display: "flex", flexDirection: "column", gap: "10px" }}>
//               {[
//                 { label: "Download PDF",  icon: "fa-file-pdf-o",  format: "pdf",  accent: "#dc2626", bg: "#fef2f2", border: "#fecaca" },
//                 { label: "Download Word", icon: "fa-file-word-o", format: "word", accent: "#1d4ed8", bg: "#eff6ff", border: "#bfdbfe" },
//                 { label: "Download JSON", icon: "fa-code",        format: "json", accent: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0" },
//               ].map(({ label, icon, format, accent, bg, border }) => (
//                 <button
//                   key={format}
//                   onClick={() => handleDownloadOnly(format)}
//                   style={{
//                     display: "flex", alignItems: "center", gap: "12px",
//                     padding: "12px 16px", borderRadius: "12px",
//                     background: bg, border: `1px solid ${border}`,
//                     cursor: "pointer", transition: "all 0.15s", textAlign: "left",
//                   }}
//                   onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = `0 4px 12px ${border}`; }}
//                   onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
//                 >
//                   <div style={{
//                     width: "36px", height: "36px", borderRadius: "9px",
//                     background: "white", border: `1px solid ${border}`,
//                     display: "flex", alignItems: "center", justifyContent: "center",
//                     flexShrink: 0,
//                   }}>
//                     <i className={`fa ${icon}`} style={{ color: accent, fontSize: "15px" }}></i>
//                   </div>
//                   <span style={{ fontWeight: 600, fontSize: "14px", color: "#1e293b" }}>{label}</span>
//                 </button>
//               ))}

//               <button
//                 onClick={() => setShowDownloadModal(false)}
//                 style={{
//                   padding: "10px", borderRadius: "10px",
//                   background: "transparent", border: "1px solid #e2e8f0",
//                   color: "#94a3b8", fontSize: "13px", fontWeight: 500,
//                   cursor: "pointer", marginTop: "2px", transition: "all 0.15s",
//                 }}
//                 onMouseEnter={e => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.color = "#64748b"; }}
//                 onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#94a3b8"; }}
//               >
//                 Cancel
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       <style>{`
//         @keyframes fadeInUp {
//           from { opacity: 0; transform: translateY(12px); }
//           to   { opacity: 1; transform: translateY(0); }
//         }

//         /* 1. HIDE ALL DEFAULT PANELS TO KILL THE FIRST WHITE GAP */
//         .gjs-pn-panels, .gjs-pn-devices-c {
//             display: none !important;
//         }

//         /* 2. THE GREY DESK (OUTER CANVAS) - LOCK IT DOWN COMPLETELY */
//         /* To prevent lag, we strictly forbid scrolling here. The iframe inside handles it natively. */
//         .gjs-cv-canvas {
//             position: absolute !important;
//             top: 0 !important; 
//             left: 0 !important;
//             width: 100% !important;
//             height: 100% !important;
//             background-color: #e8edf5 !important; 
//             overflow: hidden !important; 
//         }

//         /* 3. THE A4 PAPER (FRAME WRAPPER) - TRANSPARENT PASSTHROUGH */
//         .gjs-frame-wrapper {
//             width: 100% !important; 
//             height: 100% !important;
//             margin: 0 !important; 
//             padding: 0 !important; 
//             position: absolute !important;
//             top: 0 !important; 
//             left: 0 !important;
//             background: transparent !important;
//             box-shadow: none !important;
//             transform: none !important;
//             border-radius: 0 !important;
//             overflow: hidden !important; 
//         }

//         .gjs-frame {
//             width: 100% !important;
//             height: 100% !important;
//             border: none !important;
//             display: block !important;
//         }

//         /* --- UI Theme overrides (Keep as is) --- */
//         .gjs-one-bg   { background-color: #ffffff !important; }
//         .gjs-two-bg   { background-color: #f8fafc !important; }
//         .gjs-three-bg { background-color: #f1f5f9 !important; }
//         .gjs-one-color   { color: #1e293b !important; }
//         .gjs-two-color   { color: #64748b !important; }
//         .gjs-three-color { color: #94a3b8 !important; }
//         .gjs-four-color  { color: #2563eb !important; }
//         .gjs-four-color-h:hover { color: #1d4ed8 !important; }

//         #blocks input, #blocks select, #blocks textarea,
//         #trait-manager input, #trait-manager select, #trait-manager textarea,
//         #style-manager input, #style-manager select, #style-manager textarea {
//           color: #1e293b !important;
//           background-color: white !important;
//           border: 1px solid #e2e8f0 !important;
//           border-radius: 6px !important;
//           font-size: 12px !important;
//           font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
//         }
//         #blocks input::placeholder, #trait-manager input::placeholder, #style-manager input::placeholder {
//           color: #94a3b8 !important;
//         }

//         #blocks .gjs-field,
//         #trait-manager .gjs-field,
//         #style-manager .gjs-field {
//           background: white !important;
//           border: 1px solid #e2e8f0 !important;
//           border-radius: 6px !important;
//           color: #1e293b !important;
//         }
//         #blocks .gjs-field:focus-within,
//         #trait-manager .gjs-field:focus-within,
//         #style-manager .gjs-field:focus-within {
//           border-color: #2563eb !important;
//           box-shadow: 0 0 0 3px rgba(37,99,235,0.1) !important;
//         }
//         #style-manager .gjs-field-arrow-u,
//         #style-manager .gjs-field-arrow-d { border-color: #94a3b8 transparent !important; }

//         #blocks,
//         #blocks .gjs-block-categories,
//         #blocks .gjs-block-category { background: white !important; border: none !important; }

//         #blocks .gjs-blocks-c {
//           background: white !important;
//           padding: 16px 14px !important;
//           display: grid !important;
//           grid-template-columns: 1fr 1fr !important;
//           gap: 12px !important;
//         }

//         #blocks .gjs-block {
//           background: #ffffff !important;
//           border: 1px solid #e5e7eb !important;
//           border-radius: 12px !important;
//           padding: 16px 10px !important;
//           margin: 0 !important;
//           width: auto !important;
//           min-height: 85px !important;
//           display: flex !important;
//           flex-direction: column !important;
//           align-items: center !important;
//           justify-content: center !important;
//           gap: 12px !important;
//           cursor: grab !important;
//           transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1) !important;
//           box-shadow: 0 1px 2px rgba(0,0,0,0.02) !important;
//         }
        
//         #blocks .gjs-block:hover {
//           background: #f8fafc !important;
//           border-color: #cbd5e1 !important;
//           transform: translateY(-2px) !important;
//           box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05), 0 4px 6px -4px rgba(0,0,0,0.025) !important;
//         }

//         #blocks .gjs-block__media {
//           display: flex !important;
//           align-items: center !important;
//           justify-content: center !important;
//           width: 38px !important;
//           height: 38px !important;
//           border-radius: 10px !important;
//           background: #eff6ff !important;
//           color: #2563eb !important;
//           margin-bottom: 0 !important;
//           transition: all 0.2s ease !important;
//         }
        
//         #blocks .gjs-block__media svg {
//           width: 20px !important;
//           height: 20px !important;
//           stroke-width: 2px !important;
//         }

//         #blocks .gjs-block:hover .gjs-block__media {
//           background: #2563eb !important;
//           color: white !important;
//           transform: scale(1.05) !important;
//         }

//         #blocks .gjs-block__label {
//           font-size: 11px !important;
//           font-weight: 500 !important;
//           color: #475569 !important;
//           letter-spacing: 0.01em !important;
//           font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
//         }
//         #blocks .gjs-block:hover .gjs-block__label { color: #0f172a !important; }

//         #trait-manager,
//         #trait-manager .gjs-trt-traits { background: white !important; }

//         #trait-manager .gjs-trt-trait {
//           padding: 8px 0 !important;
//           border-bottom: 1px solid #f1f5f9 !important;
//           gap: 8px !important;
//         }
//         #trait-manager .gjs-label,
//         #trait-manager .gjs-trt-trait__label {
//           color: #374151 !important;
//           font-size: 12px !important;
//           font-weight: 600 !important;
//           font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
//         }

//         #style-manager,
//         #style-manager .gjs-sm-sectors { background: white !important; }

//         #style-manager .gjs-sm-sector {
//           background: white !important;
//           border: none !important;
//           border-bottom: 1px solid #f1f5f9 !important;
//           margin: 0 !important;
//         }
//         #style-manager .gjs-sm-sector__title,
//         #style-manager .gjs-sm-sector-title {
//           background: #f8fafc !important;
//           color: #1e293b !important;
//           font-size: 10.5px !important;
//           font-weight: 700 !important;
//           letter-spacing: 0.08em !important;
//           text-transform: uppercase !important;
//           padding: 10px 14px !important;
//           border-bottom: 1px solid #e2e8f0 !important;
//           cursor: pointer !important;
//           font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
//         }
//         #style-manager .gjs-sm-sector__title:hover,
//         #style-manager .gjs-sm-sector-title:hover { background: #eff6ff !important; color: #2563eb !important; }

//         #style-manager .gjs-sm-properties { padding: 10px 12px !important; background: white !important; }
//         #style-manager .gjs-sm-property  { margin-bottom: 10px !important; background: white !important; }

//         #style-manager .gjs-sm-property__label,
//         #style-manager .gjs-sm-label,
//         #style-manager .gjs-label {
//           color: #374151 !important;
//           font-size: 11.5px !important;
//           font-weight: 600 !important;
//           margin-bottom: 5px !important;
//           font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
//         }

//         #style-manager .gjs-radio-items { background: white !important; border: 1px solid #e2e8f0 !important; border-radius: 8px !important; overflow: hidden !important; }
//         #style-manager .gjs-radio-item  { background: white !important; color: #475569 !important; border-color: #e2e8f0 !important; }
//         #style-manager .gjs-radio-item:hover { background: #f1f5f9 !important; }
//         #style-manager input[type="radio"]:checked + .gjs-radio-item,
//         #style-manager .gjs-radio-item.gjs-radio-item--active {
//           background: #1e3a8a !important; color: white !important;
//         }
//         #style-manager .gjs-radio-item label { color: inherit !important; }

//         #style-manager .gjs-field-color-picker { border: 1px solid #e2e8f0 !important; border-radius: 4px !important; }

//         #style-manager .gjs-sm-composite { background: #f8fafc !important; border: 1px solid #e2e8f0 !important; border-radius: 8px !important; padding: 8px !important; }
//         #style-manager .gjs-sm-composite .gjs-sm-property__label { font-size: 10px !important; color: #94a3b8 !important; }

//         .gjs-toolbar {
//           background: #1e3a8a !important;
//           border-radius: 8px !important;
//           box-shadow: 0 4px 16px rgba(0,0,0,0.2) !important;
//           padding: 2px !important;
//         }
//         .gjs-toolbar-item {
//           color: rgba(255,255,255,0.9) !important;
//           border-radius: 5px !important;
//           transition: background 0.12s !important;
//         }
//         .gjs-toolbar-item:hover { background: rgba(255,255,255,0.18) !important; color: white !important; }

//         .gjs-selected { outline: 2px solid #2563eb !important; outline-offset: 1px !important; }
//         .gjs-hovered  { outline: 1px dashed #93c5fd !important; }
//       `}</style>
//     </div>
//   );
// }

//=================================================================================================

// CVEditor2.jsx
import React, { useEffect, useState, useRef } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom"; 
import grapesjs from "grapesjs";
import "grapesjs/dist/css/grapes.min.css";
import webpagePlugin from "grapesjs-preset-webpage"; 
import "../styles/CVEditor.css";
import { saveAs } from "file-saver";
import { getTemplateById, saveCv, getUserCvById } from "../services/cvTemplateService";

export default function CVEditor({ templateId: propId }) {
  const [editor, setEditor] = useState(null);
  const [template, setTemplate] = useState(null);
  const isLoadedRef = useRef(false);
  const { id: routeId } = useParams();
  const activeId = propId || routeId;

  const [searchParams] = useSearchParams();
  const editCvId = searchParams.get("cvId"); 
  const isExistingCv = !!editCvId; 
  
  const [userCvId, setUserCvId] = useState(isExistingCv ? Number(editCvId) : 0);
  const [activeTemplateId, setActiveTemplateId] = useState(!isNaN(activeId) ? Number(activeId) : 0);

  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const navigate = useNavigate();

  useEffect(() => {
    const loadInitialData = async () => {
      if (activeId === "import") {
        const importedHtml = sessionStorage.getItem("importedCvContent");
        if (importedHtml) {
          setTemplate({ id: "imported", htmlContent: importedHtml, jsonContent: null });
        }
        return;
      }

      if (activeId === "blank" && !isExistingCv) {
        setTemplate({ htmlContent: '<div style="text-align:center; padding-top: 40px;"><h1>Start building your CV</h1><p>Drag elements from the right</p></div>' });
        return;
      }

      if (isExistingCv) {
        try {
          const savedCvData = await getUserCvById(userCvId);
          if (savedCvData) {
            setActiveTemplateId(savedCvData.templateId || savedCvData.TemplateId || 0);
            setTemplate({ 
              jsonContent: savedCvData.jsonContent || savedCvData.JsonContent,
              htmlContent: "" 
            });
          }
        } catch (err) {
          console.error("Failed to load user CV:", err);
        }
      } else if (activeId) {
        try {
          const data = await getTemplateById(activeId);
          setTemplate(data);
        } catch (err) {
          console.error("Failed to load template:", err);
        }
      }
    };
    
    loadInitialData();
  }, [activeId, isExistingCv, userCvId]);

  useEffect(() => {
    if (isLoadedRef.current) return;
    isLoadedRef.current = true;

    const editorInstance = grapesjs.init({
      container: "#gjs",
      height: "100%",
      width: "100%",
      fromElement: false, 
      storageManager: false, 
      avoidInlineStyle: false, 
      forceClass: false,       

      panels: { defaults: [] },
      // Brought over from CVEditor1 to ensure toolbox overrides apply properly
      plugins: ["gjs-preset-webpage"], 
      pluginsOpts: {
        "gjs-preset-webpage": {
          panels: false,
          textEditor: {
            buttons: [
              { id: 'bold', label: '<b>B</b>', command: 'bold' },
              { id: 'italic', label: '<i>I</i>', command: 'italic' },
              { id: 'underline', label: '<u>U</u>', command: 'underline' },
              { id: 'strikethrough', label: '<s>S</s>', command: 'strikethrough' },
              { id: 'link', label: '🔗', command: 'link' },
              { id: 'unlink', label: '❌', command: 'unlink' },
            ]
          }
        }
      },
      assetManager: {
        upload: false,
        embedAsBase64: true,
        autoAdd: true,
        dropzone: 1,
        openAssetsOnDrop: 0,
      },
      canvas: {
        styles: [
          "https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;700&family=Open+Sans:wght@300;400;700&family=Lato:wght@300;400;700&family=Montserrat:wght@300;400;700&family=Merriweather:wght@300;400;700&family=Playfair+Display:wght@400;700&display=swap",
          "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css",
          `
          /* --- THE EXPORTABLE A4 STYLES --- */
          /* These apply strictly to the exported document logic */
          body { 
            background-color: #ffffff !important; 
            width: 210mm !important; 
            min-height: 297mm !important; 
            padding: 20mm !important; 
            box-sizing: border-box !important;
            color: #333 !important;
          }

          body::before, body::after {
            content: "";
            display: table;
          }

          /* Neutralize legacy template wrappers */
          .cv-paper-container, .imported-cv-wrapper {
            width: 100% !important; max-width: 100% !important; min-height: auto !important;
            padding: 0 !important; margin: 0 !important; background: transparent !important; box-shadow: none !important;
          }

          /* Typography */
          h1 { font-size: 26pt !important; font-weight: 700 !important; border-bottom: 2px solid #333 !important; padding-bottom: 10px !important; margin-top: 0 !important; }
          h2 { font-size: 16pt !important; font-weight: 700 !important; margin-top: 20px !important; border-bottom: 1px solid #eee !important; color: #2c3e50 !important; }
          p { font-size: 11pt !important; margin-bottom: 8px !important; }
          b, strong { font-weight: 700 !important; }
          ul { padding-left: 20px !important; margin-bottom: 15px !important; }
          li { margin-bottom: 5px !important; }
          `
        ],
      },
      blockManager: { appendTo: "#blocks" },
      traitManager: { appendTo: "#trait-manager" },
      styleManager: {
        appendTo: "#style-manager",
        sectors: [{
          name: 'Quick Tools',
          open: true,
          properties: [
            { property: 'font-family', name: 'Font Type', type: 'select', defaults: 'Roboto, sans-serif', options: [{ value: 'Roboto, sans-serif', name: 'Roboto' }, { value: 'Open Sans, sans-serif', name: 'Open Sans' }, { value: 'Lato, sans-serif', name: 'Lato' }, { value: 'Montserrat, sans-serif', name: 'Montserrat' }, { value: 'Arial, Helvetica, sans-serif', name: 'Arial' }, { value: 'Verdana, Geneva, sans-serif', name: 'Verdana' }, { value: 'Merriweather, serif', name: 'Merriweather' }, { value: 'Playfair Display, serif', name: 'Playfair Display' }, { value: 'Times New Roman, serif', name: 'Times New Roman' }, { value: 'Courier New, monospace', name: 'Courier' }] },
            { property: 'font-size', name: 'Text Size', type: 'select', defaults: '16px', options: [{ value: '10px', name: '10px' }, { value: '12px', name: '12px' }, { value: '14px', name: '14px' }, { value: '16px', name: '16px' }, { value: '18px', name: '18px' }, { value: '20px', name: '20px' }, { value: '24px', name: '24px' }, { value: '32px', name: '32px' }, { value: '48px', name: '48px' }] },
            { property: 'font-weight', name: 'Bold', type: 'checkbox', valueTrue: 'bold', valueFalse: 'normal' },
            { property: 'font-style', name: 'Italic', type: 'checkbox', valueTrue: 'italic', valueFalse: 'normal' },
            { property: 'list-style-type', name: 'List Style', type: 'select', defaults: 'disc', options: [{ value: 'disc', name: 'Disc (●)' }, { value: 'circle', name: 'Circle (○)' }, { value: 'square', name: 'Square (■)' }, { value: 'decimal', name: 'Numbers (1, 2, 3)' }, { value: 'lower-alpha', name: 'Letters (a, b, c)' }, { value: 'none', name: 'None' }] },
            { 
              property: 'text-align', 
              name: 'Alignment', 
              type: 'radio', 
              defaults: 'left', 
              list: [
                { value: 'left', title: 'Left', className: 'fa fa-align-left' }, 
                { value: 'center', title: 'Center', className: 'fa fa-align-center' }, 
                { value: 'right', title: 'Right', className: 'fa fa-align-right' }, 
                { value: 'justify', title: 'Justify', className: 'fa fa-align-justify' }
              ] 
            },
            { property: 'color', name: 'Text Color', type: 'color', full: true },
            { property: 'background-color', name: 'Background', type: 'color', full: true },
            { 
                property: 'border-style', 
                name: 'Outline Type', 
                type: 'select', 
                defaults: 'solid', 
                options: [
                    {value: 'none', name: 'No Outline'}, 
                    {value: 'solid', name: 'Solid'}, 
                    {value: 'dashed', name: 'Dashed'}, 
                    {value: 'dotted', name: 'Dotted'}
                ] 
            },
            {
                property: 'border-width',
                type: 'composite',
                name: 'Outline Position (px)',
                properties: [
                    { property: 'border-top-width', name: 'Top', type: 'integer', defaults: '0' },
                    { property: 'border-right-width', name: 'Right', type: 'integer', defaults: '0' },
                    { property: 'border-bottom-width', name: 'Bottom', type: 'integer', defaults: '0' },
                    { property: 'border-left-width', name: 'Left', type: 'integer', defaults: '0' }
                ]
            },
            { property: 'padding', name: 'Padding', type: 'integer' },
            { property: 'margin', name: 'Margin', type: 'integer' },
            { property: 'border-radius', name: 'Round Corners', type: 'integer' },
          ]
        }]
      },
    });

    editorInstance.on('load', () => {
      const doc = editorInstance.Canvas.getDocument();
      const style = doc.createElement('style');
      style.id = 'editor-ui-theme-injection';
      style.innerHTML = `
        html {
          background-color: #e8edf5 !important; /* The Grey Desk */
          min-height: 100%;
          padding-bottom: 40px !important; /* Buffer for bottom scroll */
          box-sizing: border-box !important;
          /* NATIVE IFRAME SCROLL: This entirely eliminates the lag and coordinate bugs */
          overflow-y: auto !important; 
          overflow-x: hidden !important;
        }
        body { 
          margin: 40px auto 0 auto !important; /* Creates 40px gap at top and centers the A4 horizontally */
          box-shadow: 0 8px 30px rgba(0,0,0,0.12) !important;
          position: relative !important;
        }
        /* Match scrollbar to the UI */
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
      `;
      doc.head.appendChild(style);
    });

    editorInstance.Commands.add("cmd-undo", { run: (ed) => ed.UndoManager.undo() });
    editorInstance.Commands.add("cmd-redo", { run: (ed) => ed.UndoManager.redo() });
    editorInstance.Commands.add("cmd-clear", { run: (ed) => ed.DomComponents.clear() });

    editorInstance.DomComponents.addType('smart-list', {
      model: {
        defaults: {
          tagName: 'div',
          droppable: false,
          attributes: { class: 'smart-list-wrapper' },
          style: { 'padding': '10px', 'list-style-type': 'disc' },
          traits: [{ type: 'number', name: 'item_count', label: 'Item Count', min: 1, max: 20, default: 3, changeProp: 1 }],
          item_count: 3
        },
        init() {
          this.on('change:item_count', this.updateList);
          this.updateList();
        },
        updateList() {
          const count = this.get('item_count');
          let listItems = '';
          for (let i = 0; i < count; i++) { listItems += `<li>List item ${i + 1}</li>`; }
          this.components(`<ul style="margin: 0; padding-left: 20px; list-style: inherit;">${listItems}</ul>`);
        }
      },
    });

    editorInstance.BlockManager.add("text-block", { 
      label: "Text Area", 
      media: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>`,
      content: '<div style="padding: 10px;">Type here...</div>'
    });
    
    editorInstance.BlockManager.add("column-split", { 
      label: "2 Columns", 
      media: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="12" y1="3" x2="12" y2="21"/></svg>`,
      content: `<div style="display: flex; gap: 10px;"><div style="flex: 1; border: 1px dashed #ccc; padding: 10px;">Left</div><div style="flex: 1; border: 1px dashed #ccc; padding: 10px;">Right</div></div>` 
    });
    
    editorInstance.BlockManager.add("heading-block", { 
      label: "Heading", 
      media: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M4 6v12M20 6v12"/></svg>`,
      content: '<h2>Heading Title</h2>'
    });
    
    editorInstance.BlockManager.add("link-block", { 
      label: "Link / Button", 
      media: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
      content: `<a href="#" style="display:inline-block; padding: 8px 15px; background-color: #007bff; color: white; border-radius: 4px; text-decoration: none;">Button</a>` 
    });
    
    editorInstance.BlockManager.add("image-block", { 
      label: "Image", 
      media: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
      content: { type: "image", style: { maxWidth: "100%", height: "auto" } }
    });
    
    editorInstance.BlockManager.add("smart-list-block", { 
      label: "Smart List", 
      media: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
      content: { type: 'smart-list' } 
    });
    
    editorInstance.BlockManager.add("divider-block", { 
      label: "Line Divider", 
      media: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
      content: `<div style="padding: 10px 0;"><hr style="border: 0; border-top: 1px solid #000; opacity: 0.3;" /></div>` 
    });
    
    editorInstance.BlockManager.add("skill-bar", { 
      label: "Skill Bar", 
      media: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="10" width="20" height="4" rx="2"/><rect x="2" y="10" width="12" height="4" rx="2" fill="currentColor"/></svg>`,
      content: `<div style="padding: 10px 0;"><div style="font-weight: bold;">Skill Name</div><div style="background: #eee; height: 10px; width: 100%;"><div style="background: #007bff; height: 100%; width: 75%;"></div></div></div>` 
    });

    setEditor(editorInstance);

    return () => {
      if (editorInstance) {
        editorInstance.destroy();
        isLoadedRef.current = false;
      }
    };
  }, []);

  useEffect(() => {
    if (!editor || !template) return;

    const timer = setTimeout(() => {
      editor.UndoManager.stop();
      editor.DomComponents.getComponents().reset(); 
      editor.CssComposer.getAll().reset();
      
      let loaded = false;
      if (activeId === "import" && template.htmlContent) {
        editor.setComponents(template.htmlContent);
        loaded = true;
      } 
      else if (template.jsonContent) {
        try {
          const projectData = typeof template.jsonContent === "string" ? JSON.parse(template.jsonContent) : template.jsonContent;
          editor.loadProjectData(projectData);
          loaded = true;
        } catch (e) { }
      }

      if (!loaded) {
        editor.setComponents(template.htmlContent || '');
        editor.setStyle(template.cssContent || "");
      }

      editor.UndoManager.start();
      editor.UndoManager.clear(); 
      editor.refresh();
    }, 150); 

    return () => clearTimeout(timer);
  }, [editor, template, activeId]);

  const downloadJSON = (json) => {
    const blob = new Blob([json], { type: "application/json" });
    saveAs(blob, "MyCV.json");
  };

  const downloadFromNode = async (format) => {
    if (!editor) return;
    const html = editor.getHtml();
    const css = editor.getCss();
    const url = format === "pdf" ? "http://localhost:4000/export/pdf" : "http://localhost:4000/export/word";

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html, css }),
      });
      if (!res.ok) throw new Error("Failed");
      const blob = await res.blob();
      saveAs(blob, `MyCV.${format === "pdf" ? "pdf" : "docx"}`);
    } catch (err) {
      alert("Backend export failed. Ensure your Node server is running on port 4000.");
    }
  };

  const handleSaveOnly = async () => {
    if (!editor || !template) return;

    const json = JSON.stringify(editor.getProjectData());

    try {
      const savedData = await saveCv({
        id: userCvId, 
        templateId: activeTemplateId,
        jsonContent: json,
        atsScore: 0,
        previewImageUrl: null
      });

      if (savedData && (savedData.id || savedData.Id)) {
         setUserCvId(savedData.id || savedData.Id); 
      }

      alert("Saved successfully!");
    } catch (err) {
      console.error(err);
      alert("Save failed.");
    }
  };

  const handleDownloadOnly = async (format) => {
    if (!editor) return;

    const json = JSON.stringify(editor.getProjectData());

    if (format === "json") {
      downloadJSON(json);
    } else {
      await downloadFromNode(format);
    }
  };

  const runCmd = (cmd) => editor?.runCommand(cmd);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "#f8fafc", overflow: "hidden" }}>

      <header style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: "64px", padding: "0 24px",
        background: "white", borderBottom: "1px solid #e5e7eb",
        zIndex: 50, flexShrink: 0,
      }}>

        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <button
            onClick={() => navigate("/build-cv")}
            style={{
              display: "flex", alignItems: "center", gap: "6px",
              padding: "8px", borderRadius: "8px",
              background: "transparent", border: "none",
              color: "#4b5563", fontSize: "14px", fontWeight: 500,
              cursor: "pointer", transition: "background 0.15s, color 0.15s",
              fontFamily: "inherit",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "#f3f4f6"; e.currentTarget.style.color = "#111827"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#4b5563"; }}
          >
            <i className="fa fa-arrow-left" style={{ fontSize: "12px" }}></i>
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{
              width: "32px", height: "32px", borderRadius: "8px",
              background: "#1e3a8a",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
                <path d="M5 3v4"/><path d="M19 17v4"/>
                <path d="M3 5h4"/><path d="M17 19h4"/>
              </svg>
            </div>
            <span style={{ fontSize: "18px", fontWeight: 700, color: "#111827", letterSpacing: "-0.01em" }}>
              Tellix
            </span>
          </div>

          <div style={{ width: "1px", height: "20px", background: "#e5e7eb" }}></div>

          <div style={{
            display: "flex", alignItems: "center", gap: "6px",
            background: "#eff6ff",
            border: "1px solid #bfdbfe",
            borderRadius: "8px",
            padding: "4px 10px",
          }}>
            <i className="fa fa-file-text" style={{ fontSize: "11px", color: "#1e3a8a" }}></i>
            <span style={{
              fontSize: "13px", fontWeight: 700, color: "#1e3a8a",
              letterSpacing: "0.01em",
              fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            }}>
              CV Editor
            </span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "2px" }}>
          {[
            { cmd: "cmd-undo",  icon: "fa-undo",  title: "Undo"  },
            { cmd: "cmd-redo",  icon: "fa-repeat", title: "Redo" },
            { cmd: "cmd-clear", icon: "fa-trash",  title: "Clear canvas" },
          ].map(({ cmd, icon, title }) => (
            <button
              key={cmd}
              title={title}
              onClick={() => runCmd(cmd)}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                width: "36px", height: "36px", borderRadius: "8px",
                background: "transparent", border: "none",
                color: "#374151", cursor: "pointer", transition: "background 0.15s",
                fontFamily: "inherit",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = "#f3f4f6"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
            >
              <i className={`fa ${icon}`} style={{ fontSize: "14px" }}></i>
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            onClick={() => {
              setIsSidebarOpen(!isSidebarOpen);
              setTimeout(() => editor?.refresh(), 50); 
            }}
            style={{
              display: "flex", alignItems: "center", gap: "8px",
              padding: "8px 12px", borderRadius: "8px",
              background: isSidebarOpen ? "#eff6ff" : "transparent", 
              border: "none",
              color: isSidebarOpen ? "#1e3a8a" : "#374151", fontWeight: 500, fontSize: "14px",
              cursor: "pointer", transition: "all 0.15s",
              fontFamily: "inherit",
              marginRight: "8px"
            }}
            title={isSidebarOpen ? "Hide Tools" : "Show Tools"}
            onMouseEnter={e => { if(!isSidebarOpen) e.currentTarget.style.background = "#f3f4f6"; }}
            onMouseLeave={e => { if(!isSidebarOpen) e.currentTarget.style.background = "transparent"; }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="15" y1="3" x2="15" y2="21"></line>
            </svg>
            <span>Tools</span>
          </button>

          <button
            onClick={handleSaveOnly}
            style={{
              display: "flex", alignItems: "center", gap: "8px",
              padding: "8px 12px", borderRadius: "8px",
              background: "transparent", border: "none",
              color: "#374151", fontWeight: 500, fontSize: "14px",
              cursor: "pointer", transition: "background 0.15s",
              fontFamily: "inherit",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "#f3f4f6"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
          >
            <i className="fa fa-save" style={{ fontSize: "14px" }}></i>
            <span>Save</span>
          </button>

          <button
            onClick={() => setShowDownloadModal(true)}
            style={{
              display: "flex", alignItems: "center", gap: "8px",
              padding: "8px 16px", borderRadius: "8px",
              background: "#1e3a8a", border: "none",
              color: "white", fontWeight: 500, fontSize: "14px",
              cursor: "pointer", transition: "background 0.15s",
              fontFamily: "inherit",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "#1e40af"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "#1e3a8a"; }}
          >
            <i className="fa fa-download" style={{ fontSize: "14px" }}></i>
            <span>Download</span>
          </button>
        </div>
      </header>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

        <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
          <div id="gjs" style={{ height: "100%", width: "100%" }}></div>
        </div>

        <aside style={{
          width: "268px", 
          flexShrink: 0,
          background: "white",
          borderLeft: "1px solid #e2e8f0",
          display: isSidebarOpen ? "flex" : "none",
          flexDirection: "column", overflowY: "auto",
          boxShadow: "-2px 0 12px rgba(0,0,0,0.04)",
        }}>

          <div style={{ borderBottom: "1px solid #f1f5f9" }}>
            <div style={{
              display: "flex", alignItems: "center", gap: "12px",
              padding: "16px 20px",
              background: "white",
              borderBottom: "1px solid #e2e8f0",
            }}>
              <div style={{
                width: "30px", height: "30px", borderRadius: "8px",
                background: "#eff6ff", border: "1px solid #dbeafe",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                  <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                  <rect x="14" y="14" width="7" height="7" rx="1"></rect>
                  <rect x="3" y="14" width="7" height="7" rx="1"></rect>
                </svg>
              </div>
              <span style={{ fontSize: "12px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Add Elements
              </span>
            </div>
            <div id="blocks" style={{ background: "#f8fafc" }}></div>
          </div>

          <div style={{ borderBottom: "1px solid #f1f5f9" }}>
            <div style={{
              display: "flex", alignItems: "center", gap: "12px",
              padding: "16px 20px",
              background: "white",
              borderBottom: "1px solid #e2e8f0",
            }}>
              <div style={{
                width: "30px", height: "30px", borderRadius: "8px",
                background: "#faf5ff", border: "1px solid #f3e8ff",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9333ea" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="4" y1="21" x2="4" y2="14"></line>
                  <line x1="4" y1="10" x2="4" y2="3"></line>
                  <line x1="12" y1="21" x2="12" y2="12"></line>
                  <line x1="12" y1="8" x2="12" y2="3"></line>
                  <line x1="20" y1="21" x2="20" y2="16"></line>
                  <line x1="20" y1="12" x2="20" y2="3"></line>
                  <line x1="1" y1="14" x2="7" y2="14"></line>
                  <line x1="9" y1="8" x2="15" y2="8"></line>
                  <line x1="17" y1="16" x2="23" y2="16"></line>
                </svg>
              </div>
              <span style={{ fontSize: "12px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Item Settings
              </span>
            </div>
            <div id="trait-manager" style={{ padding: "8px 12px 12px", background: "white" }}></div>
          </div>

          <div>
            <div style={{
              display: "flex", alignItems: "center", gap: "12px",
              padding: "16px 20px",
              background: "white",
              borderBottom: "1px solid #e2e8f0",
            }}>
              <div style={{
                width: "30px", height: "30px", borderRadius: "8px",
                background: "#f0fdf4", border: "1px solid #dcfce7",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"></path>
                  <path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"></path>
                </svg>
              </div>
              <span style={{ fontSize: "12px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Edit Style
              </span>
            </div>
            <div id="style-manager" style={{ background: "white" }}></div>
          </div>
        </aside>
      </div>

      {showDownloadModal && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 100,
          background: "rgba(15,23,42,0.5)", backdropFilter: "blur(4px)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowDownloadModal(false); }}
        >
          <div style={{
            background: "white", borderRadius: "20px",
            width: "360px", boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
            overflow: "hidden", animation: "fadeInUp 0.2s ease",
          }}>
            <div style={{
              padding: "20px 24px 16px",
              borderBottom: "1px solid #f1f5f9",
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>
              <div>
                <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: "#1e293b" }}>
                  Export Your CV
                </h3>
                <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#94a3b8" }}>
                  Choose a format to download
                </p>
              </div>
              <button
                onClick={() => setShowDownloadModal(false)}
                style={{
                  width: "32px", height: "32px", borderRadius: "8px",
                  background: "#f1f5f9", border: "none",
                  color: "#64748b", fontSize: "16px", cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.15s",
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "#e2e8f0"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "#f1f5f9"; }}
              >
                &times;
              </button>
            </div>

            <div style={{ padding: "16px 24px 20px", display: "flex", flexDirection: "column", gap: "10px" }}>
              {[
                { label: "Download PDF",  icon: "fa-file-pdf-o",  format: "pdf",  accent: "#dc2626", bg: "#fef2f2", border: "#fecaca" },
                { label: "Download Word", icon: "fa-file-word-o", format: "word", accent: "#1d4ed8", bg: "#eff6ff", border: "#bfdbfe" },
                { label: "Download JSON", icon: "fa-code",        format: "json", accent: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0" },
              ].map(({ label, icon, format, accent, bg, border }) => (
                <button
                  key={format}
                  onClick={() => handleDownloadOnly(format)}
                  style={{
                    display: "flex", alignItems: "center", gap: "12px",
                    padding: "12px 16px", borderRadius: "12px",
                    background: bg, border: `1px solid ${border}`,
                    cursor: "pointer", transition: "all 0.15s", textAlign: "left",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = `0 4px 12px ${border}`; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
                >
                  <div style={{
                    width: "36px", height: "36px", borderRadius: "9px",
                    background: "white", border: `1px solid ${border}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0,
                  }}>
                    <i className={`fa ${icon}`} style={{ color: accent, fontSize: "15px" }}></i>
                  </div>
                  <span style={{ fontWeight: 600, fontSize: "14px", color: "#1e293b" }}>{label}</span>
                </button>
              ))}

              <button
                onClick={() => setShowDownloadModal(false)}
                style={{
                  padding: "10px", borderRadius: "10px",
                  background: "transparent", border: "1px solid #e2e8f0",
                  color: "#94a3b8", fontSize: "13px", fontWeight: 500,
                  cursor: "pointer", marginTop: "2px", transition: "all 0.15s",
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.color = "#64748b"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#94a3b8"; }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* 1. HIDE ALL DEFAULT PANELS TO KILL THE FIRST WHITE GAP */
        .gjs-pn-panels, .gjs-pn-devices-c {
            display: none !important;
        }

        /* 2. THE GREY DESK (OUTER CANVAS) - LOCK IT DOWN COMPLETELY */
        /* To prevent lag, we strictly forbid scrolling here. The iframe inside handles it natively. */
        .gjs-cv-canvas {
            position: absolute !important;
            top: 0 !important; 
            left: 0 !important;
            width: 100% !important;
            height: 100% !important;
            background-color: #e8edf5 !important; 
            overflow: hidden !important; 
        }

        /* 3. THE A4 PAPER (FRAME WRAPPER) - TRANSPARENT PASSTHROUGH */
        .gjs-frame-wrapper {
            width: 100% !important; 
            height: 100% !important;
            margin: 0 !important; 
            padding: 0 !important; 
            position: absolute !important;
            top: 0 !important; 
            left: 0 !important;
            background: transparent !important;
            box-shadow: none !important;
            transform: none !important;
            border-radius: 0 !important;
            overflow: hidden !important; 
        }

        .gjs-frame {
            width: 100% !important;
            height: 100% !important;
            border: none !important;
            display: block !important;
        }

        /* --- UI Theme overrides (Keep as is) --- */
        .gjs-one-bg   { background-color: #ffffff !important; }
        .gjs-two-bg   { background-color: #f8fafc !important; }
        .gjs-three-bg { background-color: #f1f5f9 !important; }
        .gjs-one-color   { color: #1e293b !important; }
        .gjs-two-color   { color: #64748b !important; }
        .gjs-three-color { color: #94a3b8 !important; }
        .gjs-four-color  { color: #2563eb !important; }
        .gjs-four-color-h:hover { color: #1d4ed8 !important; }

        #blocks input, #blocks select, #blocks textarea,
        #trait-manager input, #trait-manager select, #trait-manager textarea,
        #style-manager input, #style-manager select, #style-manager textarea {
          color: #1e293b !important;
          background-color: white !important;
          border: 1px solid #e2e8f0 !important;
          border-radius: 6px !important;
          font-size: 12px !important;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
        }
        #blocks input::placeholder, #trait-manager input::placeholder, #style-manager input::placeholder {
          color: #94a3b8 !important;
        }

        #blocks .gjs-field,
        #trait-manager .gjs-field,
        #style-manager .gjs-field {
          background: white !important;
          border: 1px solid #e2e8f0 !important;
          border-radius: 6px !important;
          color: #1e293b !important;
        }
        #blocks .gjs-field:focus-within,
        #trait-manager .gjs-field:focus-within,
        #style-manager .gjs-field:focus-within {
          border-color: #2563eb !important;
          box-shadow: 0 0 0 3px rgba(37,99,235,0.1) !important;
        }
        #style-manager .gjs-field-arrow-u,
        #style-manager .gjs-field-arrow-d { border-color: #94a3b8 transparent !important; }

        #blocks,
        #blocks .gjs-block-categories,
        #blocks .gjs-block-category { background: white !important; border: none !important; }

        #blocks .gjs-blocks-c {
          background: white !important;
          padding: 16px 14px !important;
          display: grid !important;
          grid-template-columns: 1fr 1fr !important;
          gap: 12px !important;
        }

        #blocks .gjs-block {
          background: #ffffff !important;
          border: 1px solid #e5e7eb !important;
          border-radius: 12px !important;
          padding: 16px 10px !important;
          margin: 0 !important;
          width: auto !important;
          min-height: 85px !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 12px !important;
          cursor: grab !important;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1) !important;
          box-shadow: 0 1px 2px rgba(0,0,0,0.02) !important;
        }
        
        #blocks .gjs-block:hover {
          background: #f8fafc !important;
          border-color: #cbd5e1 !important;
          transform: translateY(-2px) !important;
          box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05), 0 4px 6px -4px rgba(0,0,0,0.025) !important;
        }

        #blocks .gjs-block__media {
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          width: 38px !important;
          height: 38px !important;
          border-radius: 10px !important;
          background: #eff6ff !important;
          color: #2563eb !important;
          margin-bottom: 0 !important;
          transition: all 0.2s ease !important;
        }
        
        #blocks .gjs-block__media svg {
          width: 20px !important;
          height: 20px !important;
          stroke-width: 2px !important;
        }

        #blocks .gjs-block:hover .gjs-block__media {
          background: #2563eb !important;
          color: white !important;
          transform: scale(1.05) !important;
        }

        #blocks .gjs-block__label {
          font-size: 11px !important;
          font-weight: 500 !important;
          color: #475569 !important;
          letter-spacing: 0.01em !important;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
        }
        #blocks .gjs-block:hover .gjs-block__label { color: #0f172a !important; }

        #trait-manager,
        #trait-manager .gjs-trt-traits { background: white !important; }

        #trait-manager .gjs-trt-trait {
          padding: 8px 0 !important;
          border-bottom: 1px solid #f1f5f9 !important;
          gap: 8px !important;
        }
        #trait-manager .gjs-label,
        #trait-manager .gjs-trt-trait__label {
          color: #374151 !important;
          font-size: 12px !important;
          font-weight: 600 !important;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
        }

        #style-manager,
        #style-manager .gjs-sm-sectors { background: white !important; }

        #style-manager .gjs-sm-sector {
          background: white !important;
          border: none !important;
          border-bottom: 1px solid #f1f5f9 !important;
          margin: 0 !important;
        }
        #style-manager .gjs-sm-sector__title,
        #style-manager .gjs-sm-sector-title {
          background: #f8fafc !important;
          color: #1e293b !important;
          font-size: 10.5px !important;
          font-weight: 700 !important;
          letter-spacing: 0.08em !important;
          text-transform: uppercase !important;
          padding: 10px 14px !important;
          border-bottom: 1px solid #e2e8f0 !important;
          cursor: pointer !important;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
        }
        #style-manager .gjs-sm-sector__title:hover,
        #style-manager .gjs-sm-sector-title:hover { background: #eff6ff !important; color: #2563eb !important; }

        #style-manager .gjs-sm-properties { padding: 10px 12px !important; background: white !important; }
        #style-manager .gjs-sm-property  { margin-bottom: 10px !important; background: white !important; }

        #style-manager .gjs-sm-property__label,
        #style-manager .gjs-sm-label,
        #style-manager .gjs-label {
          color: #374151 !important;
          font-size: 11.5px !important;
          font-weight: 600 !important;
          margin-bottom: 5px !important;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
        }

        #style-manager .gjs-radio-items { background: white !important; border: 1px solid #e2e8f0 !important; border-radius: 8px !important; overflow: hidden !important; }
        #style-manager .gjs-radio-item  { background: white !important; color: #475569 !important; border-color: #e2e8f0 !important; }
        #style-manager .gjs-radio-item:hover { background: #f1f5f9 !important; }
        #style-manager input[type="radio"]:checked + .gjs-radio-item,
        #style-manager .gjs-radio-item.gjs-radio-item--active {
          background: #1e3a8a !important; color: white !important;
        }
        #style-manager .gjs-radio-item label { color: inherit !important; }

        #style-manager .gjs-field-color-picker { border: 1px solid #e2e8f0 !important; border-radius: 4px !important; }

        #style-manager .gjs-sm-composite { background: #f8fafc !important; border: 1px solid #e2e8f0 !important; border-radius: 8px !important; padding: 8px !important; }
        #style-manager .gjs-sm-composite .gjs-sm-property__label { font-size: 10px !important; color: #94a3b8 !important; }

        .gjs-toolbar {
          background: #1e3a8a !important;
          border-radius: 8px !important;
          box-shadow: 0 4px 16px rgba(0,0,0,0.2) !important;
          padding: 2px !important;
        }
        .gjs-toolbar-item {
          color: rgba(255,255,255,0.9) !important;
          border-radius: 5px !important;
          transition: background 0.12s !important;
        }
        .gjs-toolbar-item:hover { background: rgba(255,255,255,0.18) !important; color: white !important; }

        .gjs-selected { outline: 2px solid #2563eb !important; outline-offset: 1px !important; }
        .gjs-hovered  { outline: 1px dashed #93c5fd !important; }
      `}</style>
    </div>
  );
}