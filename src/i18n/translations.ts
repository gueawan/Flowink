import { LanguageCode } from '../types/diagram';
import {
  EXTRA_LANGUAGE_BASE,
  NEW_FEATURE_TRANSLATIONS,
  NewFeatureTranslationStrings,
} from './extraLanguages';
import { V5_TRANSLATIONS, V5TranslationStrings } from './v5Strings';
import { V7_TRANSLATIONS, V7TranslationStrings } from './v7Strings';
import { buildFlowInkAiPrompt } from '../engine/jsonImport';

export interface LanguageMeta {
  code: LanguageCode;
  short: string;
  nativeName: string;
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'en', short: 'EN', nativeName: 'English' },
  { code: 'id', short: 'ID', nativeName: 'Bahasa Indonesia' },
  { code: 'jv', short: 'JV', nativeName: 'Basa Jawa' },
  { code: 'su', short: 'SU', nativeName: 'Basa Sunda' },
  { code: 'ms', short: 'MS', nativeName: 'Bahasa Melayu' },
  { code: 'ko', short: 'KO', nativeName: '한국어' },
  { code: 'ja', short: 'JA', nativeName: '日本語' },
  { code: 'zh', short: 'ZH', nativeName: '中文' },
  { code: 'es', short: 'ES', nativeName: 'Español' },
  { code: 'fr', short: 'FR', nativeName: 'Français' },
  { code: 'de', short: 'DE', nativeName: 'Deutsch' },
  { code: 'ar', short: 'AR', nativeName: 'العربية' },
];

interface BaseTranslationStrings {
  // Cover Screen
  coverTagline: string;
  coverDescription: string;
  openWorkspace: string;
  skipIntroNextTime: string;
  replayCoverTooltip: string;

  // Top Toolbar
  flowchart: string;
  mindMap: string;
  undo: string;
  redo: string;
  canvasMode: string;
  splitMode: string;
  shareLink: string;
  templates: string;
  export: string;
  options: string;
  collapseEditor: string;
  showEditor: string;
  switchToDark: string;
  switchToLight: string;
  lightUi: string;
  darkUi: string;
  language: string;
  diagramOptions: string;
  modeLabel: string;
  layoutDirection: string;
  topToBottom: string;
  leftToRight: string;
  edgeRouting: string;
  orthogonal: string;
  curved: string;
  straight: string;
  diagramTheme: string;
  customCanvasFill: string;
  transparentBg: string;
  reset: string;
  starterTemplates: string;

  // Code Editor
  flowchartSyntax: string;
  mindMapOutline: string;
  nodeSingular: string;
  nodePlural: string;
  linkSingular: string;
  linkPlural: string;
  syntax: string;
  closeGuide: string;
  copyAiPrompt: string;
  shapesHeading: string;
  connectorsHeading: string;
  smartTipsHeading: string;
  smartTipsBody: string;
  outlineRulesHeading: string;
  outlineRulesBody: string;
  syntaxIssueSingular: string;
  syntaxIssuePlural: string;
  linePrefix: string;

  // Canvas & Tool Dock
  snapGrid: string;
  resetLayout: string;
  zoomOut: string;
  zoomIn: string;
  fit: string;
  fitToScreen: string;
  miniMap: string;
  hideMiniMap: string;
  showMiniMap: string;
  toolSelect: string;
  toolPan: string;
  toolAddShape: string;
  toolConnect: string;
  toolAddGroup: string;
  duplicate: string;
  deleteLabel: string;
  clickCanvasToPlaceShape: string;
  dragPortToConnect: string;
  clickCanvasToPlaceGroup: string;

  // Align Bar
  alignLeft: string;
  alignCenterH: string;
  alignRight: string;
  alignTop: string;
  alignMiddleV: string;
  alignBottom: string;
  distributeH: string;
  distributeV: string;
  selectedCount: string;

  // Inspectors
  nodeStyleTitle: string;
  shapeLabel: string;
  fillColor: string;
  borderColor: string;
  borderWidth: string;
  textColor: string;
  resetNodeStyle: string;
  resetNodeSize: string;
  deleteNode: string;
  connectorStyleTitle: string;
  edgeLabel: string;
  optionalLabel: string;
  apply: string;
  linePattern: string;
  patternSolid: string;
  patternDashed: string;
  patternDotted: string;
  patternThick: string;
  arrowheadMode: string;
  arrowEnd: string;
  arrowBoth: string;
  arrowNone: string;
  strokeColor: string;
  reverseDirection: string;
  resetConnectorStyle: string;
  deleteConnector: string;
  groupStyleTitle: string;
  groupName: string;
  groupTint: string;
  deleteGroup: string;

  // Empty State
  emptyTitle: string;
  emptyDescription: string;
  loadUserAuth: string;
  loadStudyMindMap: string;

  // Export Modal
  exportAndBackup: string;
  projectTab: string;
  nothingToPreview: string;
  resolutionScale: string;
  jpgQuality: string;
  pdfHint: string;
  jsonHint: string;
  exportProjectJson: string;
  importProjectJson: string;
  renderingPrefix: string;
  copyPng: string;
  copySvgCode: string;

  // Mobile Nav
  editorTab: string;
  canvasTab: string;

  // Toasts
  toastRestoredLayout: string;
  toastCanvasCleared: string;
  toastLoadedTemplate: string;
  toastCopiedAiPrompt: string;
  toastShareCopied: string;
  toastShareCopiedLong: string;
  toastShareCorrupted: string;
  toastMermaidImported: string;
  toastGroupAdded: string;
  toastDuplicated: string;
  toastReversedEdge: string;
  toastExportedJson: string;
  toastLoadedJson: string;
  toastCopiedPng: string;
  toastCopiedSvg: string;
  toastAddNodeFirst: string;
}

export type TranslationStrings = BaseTranslationStrings &
  NewFeatureTranslationStrings &
  V5TranslationStrings &
  V7TranslationStrings;

const EN: BaseTranslationStrings = {
  coverTagline: 'Write structure. Draw clarity.',
  coverDescription:
    'Turn plain text, Mermaid syntax, or indented outlines into crisp flowcharts and mind maps right in your browser.',
  openWorkspace: 'Open Workspace',
  skipIntroNextTime: 'Skip intro next time',
  replayCoverTooltip: 'Show FlowInk cover screen',

  flowchart: 'Flowchart',
  mindMap: 'Mind Map',
  undo: 'Undo',
  redo: 'Redo',
  canvasMode: 'Canvas Mode',
  splitMode: 'Split Mode',
  shareLink: 'Share Link',
  templates: 'Templates',
  export: 'Export',
  options: 'Options',
  collapseEditor: 'Collapse Editor',
  showEditor: 'Show Editor',
  switchToDark: 'Switch to dark mode',
  switchToLight: 'Switch to light mode',
  lightUi: 'Light UI',
  darkUi: 'Dark UI',
  language: 'Language',
  diagramOptions: 'Diagram Options',
  modeLabel: 'Mode',
  layoutDirection: 'Layout Direction',
  topToBottom: 'Top to Bottom',
  leftToRight: 'Left to Right',
  edgeRouting: 'Edge Routing',
  orthogonal: 'Orthogonal',
  curved: 'Curved',
  straight: 'Straight',
  diagramTheme: 'Diagram Theme',
  customCanvasFill: 'Custom Canvas Fill',
  transparentBg: 'Transparent Background',
  reset: 'Reset',
  starterTemplates: 'Starter Templates',

  flowchartSyntax: 'Flowchart Syntax',
  mindMapOutline: 'Mind Map Outline',
  nodeSingular: 'node',
  nodePlural: 'nodes',
  linkSingular: 'link',
  linkPlural: 'links',
  syntax: 'Syntax',
  closeGuide: 'Close Guide',
  copyAiPrompt: 'Copy AI Prompt',
  shapesHeading: '8 Shapes (or write plain text)',
  connectorsHeading: 'Connectors',
  smartTipsHeading: 'Smart Auto-Shapes & Mermaid',
  smartTipsBody:
    'Plain text works directly: ending with "?" creates a diamond, Start/End creates a stadium, and DB/Database creates a cylinder. Standard Mermaid flowcharts also paste cleanly.',
  outlineRulesHeading: 'Indented Outline Rules',
  outlineRulesBody:
    'Put your main topic on the first line. Press Tab or add 2 spaces to create child branches underneath any parent item.',
  syntaxIssueSingular: 'Syntax Issue',
  syntaxIssuePlural: 'Syntax Issues',
  linePrefix: 'Line',

  snapGrid: 'Snap Grid',
  resetLayout: 'Reset Layout',
  zoomOut: 'Zoom out',
  zoomIn: 'Zoom in',
  fit: 'Fit',
  fitToScreen: 'Fit to Screen',
  miniMap: 'Mini-Map',
  hideMiniMap: 'Hide Mini-Map',
  showMiniMap: 'Show Mini-Map',
  toolSelect: 'Select',
  toolPan: 'Pan',
  toolAddShape: 'Add Shape',
  toolConnect: 'Connect',
  toolAddGroup: 'Add Group',
  duplicate: 'Duplicate',
  deleteLabel: 'Delete',
  clickCanvasToPlaceShape: 'Click canvas to drop shape',
  dragPortToConnect: 'Drag from any node port to another node',
  clickCanvasToPlaceGroup: 'Click canvas to place group box',

  alignLeft: 'Align Left',
  alignCenterH: 'Align Center Horizontal',
  alignRight: 'Align Right',
  alignTop: 'Align Top',
  alignMiddleV: 'Align Middle Vertical',
  alignBottom: 'Align Bottom',
  distributeH: 'Distribute Horizontally',
  distributeV: 'Distribute Vertically',
  selectedCount: 'selected',

  nodeStyleTitle: 'Node Style',
  shapeLabel: 'Shape',
  fillColor: 'Fill Color',
  borderColor: 'Border Color',
  borderWidth: 'Border Width',
  textColor: 'Text Color',
  resetNodeStyle: 'Reset Node Style',
  resetNodeSize: 'Reset Size',
  deleteNode: 'Delete Node',
  connectorStyleTitle: 'Connector Style',
  edgeLabel: 'Edge Label',
  optionalLabel: 'Optional label',
  apply: 'Apply',
  linePattern: 'Line Pattern',
  patternSolid: 'Solid',
  patternDashed: 'Dashed',
  patternDotted: 'Dotted',
  patternThick: 'Thick',
  arrowheadMode: 'Arrowhead Mode',
  arrowEnd: 'End Arrow',
  arrowBoth: 'Both Ends',
  arrowNone: 'No Arrow',
  strokeColor: 'Stroke Color',
  reverseDirection: 'Reverse Direction',
  resetConnectorStyle: 'Reset Connector Style',
  deleteConnector: 'Delete Connector',
  groupStyleTitle: 'Group Box',
  groupName: 'Group Label',
  groupTint: 'Accent Tint',
  deleteGroup: 'Delete Group',

  emptyTitle: 'Your canvas is blank',
  emptyDescription:
    'Type flowchart connections or an indented mind map in the editor, or load a starter diagram below.',
  loadUserAuth: 'Load User Auth Flow',
  loadStudyMindMap: 'Load Study Mind Map',

  exportAndBackup: 'Export & Backup',
  projectTab: 'Project',
  nothingToPreview: 'Nothing to preview yet. Add nodes in the editor.',
  resolutionScale: 'Resolution Scale',
  jpgQuality: 'JPG Quality',
  pdfHint:
    'Automatically fits your diagram onto an A4 sheet (portrait or landscape) with balanced print margins.',
  jsonHint:
    'Save a full backup containing your syntax code, manual node positions, sizes, group boxes, custom colors, and layout settings.',
  exportProjectJson: 'Export Project (.json)',
  importProjectJson: 'Import Project (.json)',
  renderingPrefix: 'Rendering',
  copyPng: 'Copy PNG',
  copySvgCode: 'Copy SVG Code',

  editorTab: 'Editor',
  canvasTab: 'Canvas',

  toastRestoredLayout: 'Restored automatic layout.',
  toastCanvasCleared: 'Canvas cleared.',
  toastLoadedTemplate: 'Loaded',
  toastCopiedAiPrompt: 'AI prompt template copied to clipboard.',
  toastShareCopied: 'Share link copied to clipboard.',
  toastShareCopiedLong:
    'Share link copied (URL is over 6,000 chars; consider .json backup for large diagrams).',
  toastShareCorrupted: 'Could not read shared link data. Loaded your workspace instead.',
  toastMermaidImported: 'Mermaid diagram converted into FlowInk syntax.',
  toastGroupAdded: 'Group container added.',
  toastDuplicated: 'Duplicated selected items.',
  toastReversedEdge: 'Connector direction reversed.',
  toastExportedJson: 'Project backup exported (.json).',
  toastLoadedJson: 'Project backup loaded.',
  toastCopiedPng: 'PNG image copied to clipboard.',
  toastCopiedSvg: 'SVG code copied to clipboard.',
  toastAddNodeFirst: 'Add at least one node before exporting.',
};

const ID: BaseTranslationStrings = {
  coverTagline: 'Tulis alur. Gambar jelas.',
  coverDescription:
    'Ubah teks biasa, sintaks Mermaid, atau daftar berindentasi menjadi flowchart dan peta pikiran langsung di browser.',
  openWorkspace: 'Buka Ruang Kerja',
  skipIntroNextTime: 'Lewati pembuka lain kali',
  replayCoverTooltip: 'Tampilkan layar pembuka FlowInk',

  flowchart: 'Flowchart',
  mindMap: 'Mind Map',
  undo: 'Urungkan',
  redo: 'Ulangi',
  canvasMode: 'Mode Kanvas',
  splitMode: 'Mode Bagi',
  shareLink: 'Bagikan Tautan',
  templates: 'Templat',
  export: 'Ekspor',
  options: 'Opsi',
  collapseEditor: 'Tutup Editor',
  showEditor: 'Buka Editor',
  switchToDark: 'Ganti ke mode gelap',
  switchToLight: 'Ganti ke mode terang',
  lightUi: 'UI Terang',
  darkUi: 'UI Gelap',
  language: 'Bahasa',
  diagramOptions: 'Opsi Diagram',
  modeLabel: 'Mode',
  layoutDirection: 'Arah Tata Letak',
  topToBottom: 'Atas ke Bawah',
  leftToRight: 'Kiri ke Kanan',
  edgeRouting: 'Gaya Garis',
  orthogonal: 'Siku',
  curved: 'Lengkung',
  straight: 'Lurus',
  diagramTheme: 'Tema Diagram',
  customCanvasFill: 'Warna Latar Kanvas',
  transparentBg: 'Latar Transparan',
  reset: 'Atur Ulang',
  starterTemplates: 'Templat Awal',

  flowchartSyntax: 'Sintaks Flowchart',
  mindMapOutline: 'Kerangka Mind Map',
  nodeSingular: 'simpul',
  nodePlural: 'simpul',
  linkSingular: 'garis',
  linkPlural: 'garis',
  syntax: 'Sintaks',
  closeGuide: 'Tutup Panduan',
  copyAiPrompt: 'Salin Prompt AI',
  shapesHeading: '8 Bentuk (atau teks biasa)',
  connectorsHeading: 'Penghubung',
  smartTipsHeading: 'Bentuk Otomatis & Mermaid',
  smartTipsBody:
    'Teks biasa langsung berfungsi: akhiran "?" menjadi belah ketupat, Mulai/Selesai menjadi kapsul, dan DB/Database menjadi silinder. Flowchart Mermaid juga bisa langsung ditempel.',
  outlineRulesHeading: 'Aturan Daftar Berindentasi',
  outlineRulesBody:
    'Tulis topik utama di baris pertama. Tekan Tab atau tambah 2 spasi untuk membuat cabang di bawah induknya.',
  syntaxIssueSingular: 'Kesalahan Sintaks',
  syntaxIssuePlural: 'Kesalahan Sintaks',
  linePrefix: 'Baris',

  snapGrid: 'Tempel Grid',
  resetLayout: 'Reset Tata Letak',
  zoomOut: 'Perkecil',
  zoomIn: 'Perbesar',
  fit: 'Pas',
  fitToScreen: 'Paskan ke Layar',
  miniMap: 'Peta Mini',
  hideMiniMap: 'Sembunyikan Peta Mini',
  showMiniMap: 'Tampilkan Peta Mini',
  toolSelect: 'Pilih',
  toolPan: 'Geser',
  toolAddShape: 'Tambah Bentuk',
  toolConnect: 'Hubungkan',
  toolAddGroup: 'Tambah Grup',
  duplicate: 'Duplikat',
  deleteLabel: 'Hapus',
  clickCanvasToPlaceShape: 'Klik kanvas untuk meletakkan bentuk',
  dragPortToConnect: 'Tarik dari titik simpul ke simpul lain',
  clickCanvasToPlaceGroup: 'Klik kanvas untuk meletakkan kotak grup',

  alignLeft: 'Rata Kiri',
  alignCenterH: 'Rata Tengah Horizontal',
  alignRight: 'Rata Kanan',
  alignTop: 'Rata Atas',
  alignMiddleV: 'Rata Tengah Vertikal',
  alignBottom: 'Rata Bawah',
  distributeH: 'Sebar Horizontal',
  distributeV: 'Sebar Vertikal',
  selectedCount: 'dipilih',

  nodeStyleTitle: 'Gaya Simpul',
  shapeLabel: 'Bentuk',
  fillColor: 'Warna Isi',
  borderColor: 'Warna Garis Tepi',
  borderWidth: 'Tebal Garis',
  textColor: 'Warna Teks',
  resetNodeStyle: 'Reset Gaya Simpul',
  resetNodeSize: 'Reset Ukuran',
  deleteNode: 'Hapus Simpul',
  connectorStyleTitle: 'Gaya Penghubung',
  edgeLabel: 'Label Garis',
  optionalLabel: 'Label opsional',
  apply: 'Terapkan',
  linePattern: 'Pola Garis',
  patternSolid: 'Padat',
  patternDashed: 'Putus',
  patternDotted: 'Titik',
  patternThick: 'Tebal',
  arrowheadMode: 'Arah Panah',
  arrowEnd: 'Satu Arah',
  arrowBoth: 'Dua Arah',
  arrowNone: 'Tanpa Panah',
  strokeColor: 'Warna Garis',
  reverseDirection: 'Balik Arah',
  resetConnectorStyle: 'Reset Gaya Garis',
  deleteConnector: 'Hapus Garis',
  groupStyleTitle: 'Kotak Grup',
  groupName: 'Nama Grup',
  groupTint: 'Warna Aksen',
  deleteGroup: 'Hapus Grup',

  emptyTitle: 'Kanvas masih kosong',
  emptyDescription:
    'Ketik alur flowchart atau daftar mind map di editor, atau muat templat awal di bawah ini.',
  loadUserAuth: 'Muat Alur Login',
  loadStudyMindMap: 'Muat Peta Belajar',

  exportAndBackup: 'Ekspor & Cadangan',
  projectTab: 'Proyek',
  nothingToPreview: 'Belum ada pratinjau. Tambahkan simpul di editor.',
  resolutionScale: 'Skala Resolusi',
  jpgQuality: 'Kualitas JPG',
  pdfHint:
    'Menyesuaikan diagram ke halaman A4 (potret atau lanskap) dengan margin cetak yang rapi.',
  jsonHint:
    'Simpan cadangan lengkap berisi kode sintaks, posisi simpul, ukuran, kotak grup, warna, dan pengaturan tata letak.',
  exportProjectJson: 'Ekspor Proyek (.json)',
  importProjectJson: 'Impor Proyek (.json)',
  renderingPrefix: 'Memproses',
  copyPng: 'Salin PNG',
  copySvgCode: 'Salin Kode SVG',

  editorTab: 'Editor',
  canvasTab: 'Kanvas',

  toastRestoredLayout: 'Tata letak otomatis dipulihkan.',
  toastCanvasCleared: 'Kanvas dibersihkan.',
  toastLoadedTemplate: 'Memuat',
  toastCopiedAiPrompt: 'Template prompt AI disalin ke papan klip.',
  toastShareCopied: 'Tautan berbagi disalin ke papan klip.',
  toastShareCopiedLong:
    'Tautan disalin (panjang URL melebihi 6.000 karakter; pertimbangkan ekspor .json untuk diagram besar).',
  toastShareCorrupted: 'Data tautan tidak valid. Memuat ruang kerja lokal.',
  toastMermaidImported: 'Diagram Mermaid diubah ke sintaks FlowInk.',
  toastGroupAdded: 'Kotak grup ditambahkan.',
  toastDuplicated: 'Elemen terpilih diduplikasi.',
  toastReversedEdge: 'Arah panah dibalik.',
  toastExportedJson: 'Cadangan proyek diekspor (.json).',
  toastLoadedJson: 'Cadangan proyek dimuat.',
  toastCopiedPng: 'Gambar PNG disalin ke papan klip.',
  toastCopiedSvg: 'Kode SVG disalin ke papan klip.',
  toastAddNodeFirst: 'Tambahkan minimal satu simpul sebelum mengekspor.',
};

const JV: BaseTranslationStrings = {
  coverTagline: 'Tulis alur. Gambar cetha.',
  coverDescription:
    'Owahi teks biasa, sintaks Mermaid, utawa dhaptar indentasi dadi flowchart lan peta pikiran langsung ing browser.',
  openWorkspace: 'Bukak Ruang Kerja',
  skipIntroNextTime: 'Liwati pambuka sesuk maneh',
  replayCoverTooltip: 'Tampilake layar pambuka FlowInk',

  flowchart: 'Flowchart',
  mindMap: 'Mind Map',
  undo: 'Batalake',
  redo: 'Baleni',
  canvasMode: 'Mode Kanvas',
  splitMode: 'Mode Pisah',
  shareLink: 'Bagi Tautan',
  templates: 'Cithakan',
  export: 'Ekspor',
  options: 'Pilihan',
  collapseEditor: 'Tutup Editor',
  showEditor: 'Bukak Editor',
  switchToDark: 'Ganti mode peteng',
  switchToLight: 'Ganti mode padhang',
  lightUi: 'UI Padhang',
  darkUi: 'UI Peteng',
  language: 'Basa',
  diagramOptions: 'Pilihan Diagram',
  modeLabel: 'Mode',
  layoutDirection: 'Arah Tata Letak',
  topToBottom: 'Ndhuwur menyang Ngisor',
  leftToRight: 'Kiwa menyang Tengen',
  edgeRouting: 'Gaya Garis',
  orthogonal: 'Siku',
  curved: 'Lengkung',
  straight: 'Lempeng',
  diagramTheme: 'Tema Diagram',
  customCanvasFill: 'Werna Latar Kanvas',
  transparentBg: 'Latar Transparan',
  reset: 'Baleni Asal',
  starterTemplates: 'Cithakan Wiwitan',

  flowchartSyntax: 'Sintaks Flowchart',
  mindMapOutline: 'Rangka Mind Map',
  nodeSingular: 'simpul',
  nodePlural: 'simpul',
  linkSingular: 'garis',
  linkPlural: 'garis',
  syntax: 'Sintaks',
  closeGuide: 'Tutup Pandhuan',
  copyAiPrompt: 'Salin Prompt AI',
  shapesHeading: '8 Wujud (utawa teks biasa)',
  connectorsHeading: 'Panyambung',
  smartTipsHeading: 'Wujud Otomatis & Mermaid',
  smartTipsBody:
    'Teks biasa langsung mlaku: mburi "?" dadi wajik, Mulai/Selesai dadi kapsul, lan DB/Database dadi silinder. Flowchart Mermaid uga bisa langsung ditempel.',
  outlineRulesHeading: 'Aturan Dhaptar Indentasi',
  outlineRulesBody:
    'Tulis topik utama ing baris pisanan. Pencet Tab utawa tambah 2 spasi kanggo nggawe cabang ing sangisore.',
  syntaxIssueSingular: 'Kaluputan Sintaks',
  syntaxIssuePlural: 'Kaluputan Sintaks',
  linePrefix: 'Baris',

  snapGrid: 'Tempel Grid',
  resetLayout: 'Reset Tata Letak',
  zoomOut: 'Cilikake',
  zoomIn: 'Gedhekake',
  fit: 'Pas',
  fitToScreen: 'Paske Layar',
  miniMap: 'Peta Cilik',
  hideMiniMap: 'Dhelikake Peta Cilik',
  showMiniMap: 'Tampilake Peta Cilik',
  toolSelect: 'Pilih',
  toolPan: 'Geser',
  toolAddShape: 'Tambah Wujud',
  toolConnect: 'Sambungake',
  toolAddGroup: 'Tambah Grup',
  duplicate: 'Duplikat',
  deleteLabel: 'Busak',
  clickCanvasToPlaceShape: 'Klik kanvas kanggo nyelehake wujud',
  dragPortToConnect: 'Seret saka titik simpul menyang simpul liya',
  clickCanvasToPlaceGroup: 'Klik kanvas kanggo nyelehake kothak grup',

  alignLeft: 'Rata Kiwa',
  alignCenterH: 'Rata Tengah Horizontal',
  alignRight: 'Rata Tengen',
  alignTop: 'Rata Ndhuwur',
  alignMiddleV: 'Rata Tengah Vertikal',
  alignBottom: 'Rata Ngisor',
  distributeH: 'Bagi Horizontal',
  distributeV: 'Bagi Vertikal',
  selectedCount: 'kapilih',

  nodeStyleTitle: 'Gaya Simpul',
  shapeLabel: 'Wujud',
  fillColor: 'Werna Isi',
  borderColor: 'Werna Pinggir',
  borderWidth: 'Kandele Garis',
  textColor: 'Werna Teks',
  resetNodeStyle: 'Reset Gaya Simpul',
  resetNodeSize: 'Reset Ukuran',
  deleteNode: 'Busak Simpul',
  connectorStyleTitle: 'Gaya Panyambung',
  edgeLabel: 'Label Garis',
  optionalLabel: 'Label opsional',
  apply: 'Trapake',
  linePattern: 'Pola Garis',
  patternSolid: 'Utuh',
  patternDashed: 'Pedhot',
  patternDotted: 'Titik',
  patternThick: 'Kandel',
  arrowheadMode: 'Arah Panah',
  arrowEnd: 'Siji Arah',
  arrowBoth: 'Rong Arah',
  arrowNone: 'Tanpa Panah',
  strokeColor: 'Werna Garis',
  reverseDirection: 'Walik Arah',
  resetConnectorStyle: 'Reset Gaya Garis',
  deleteConnector: 'Busak Garis',
  groupStyleTitle: 'Kothak Grup',
  groupName: 'Jeneng Grup',
  groupTint: 'Werna Aksen',
  deleteGroup: 'Busak Grup',

  emptyTitle: 'Kanvas isih kosong',
  emptyDescription:
    'Ketik alur flowchart utawa dhaptar mind map ing editor, utawa muat cithakan wiwitan ing ngisor iki.',
  loadUserAuth: 'Muat Alur Login',
  loadStudyMindMap: 'Muat Peta Sinau',

  exportAndBackup: 'Ekspor & Cadhangan',
  projectTab: 'Proyek',
  nothingToPreview: 'Durung ana pratinjau. Tambahake simpul ing editor.',
  resolutionScale: 'Skala Resolusi',
  jpgQuality: 'Kualitas JPG',
  pdfHint:
    'Nyesuaikake diagram menyang kertas A4 kanthi margin cetak sing rapi.',
  jsonHint:
    'Simpen cadhangan lengkap isi kode sintaks, posisi simpul, ukuran, kothak grup, werna, lan setelan tata letak.',
  exportProjectJson: 'Ekspor Proyek (.json)',
  importProjectJson: 'Impor Proyek (.json)',
  renderingPrefix: 'Nggawe',
  copyPng: 'Salin PNG',
  copySvgCode: 'Salin Kode SVG',

  editorTab: 'Editor',
  canvasTab: 'Kanvas',

  toastRestoredLayout: 'Tata letak otomatis wis dibalekake.',
  toastCanvasCleared: 'Kanvas wis diresiki.',
  toastLoadedTemplate: 'Mbukak',
  toastCopiedAiPrompt: 'Prompt AI wis disalin.',
  toastShareCopied: 'Tautan bagi wis disalin.',
  toastShareCopiedLong:
    'Tautan disalin (luwih saka 6.000 karakter; gunakake ekspor .json kanggo diagram gedhe).',
  toastShareCorrupted: 'Data tautan rusak. Mbukak ruang kerja lokal.',
  toastMermaidImported: 'Diagram Mermaid diowahi dadi sintaks FlowInk.',
  toastGroupAdded: 'Kothak grup ditambahake.',
  toastDuplicated: 'Elemen kapilih diduplikat.',
  toastReversedEdge: 'Arah panah diwalik.',
  toastExportedJson: 'Cadhangan proyek diekspor (.json).',
  toastLoadedJson: 'Cadhangan proyek dimuat.',
  toastCopiedPng: 'Gambar PNG disalin.',
  toastCopiedSvg: 'Kode SVG disalin.',
  toastAddNodeFirst: 'Tambahake paling sithik siji simpul sadurunge ekspor.',
};

const SU: BaseTranslationStrings = {
  coverTagline: 'Tulis alur. Gambar jelas.',
  coverDescription:
    'Robah teks biasa, sintaks Mermaid, atawa daptar indentasi jadi flowchart jeung peta pikiran langsung dina browser.',
  openWorkspace: 'Buka Ruang Gawé',
  skipIntroNextTime: 'Liwat bubuka engké deui',
  replayCoverTooltip: 'Témbongkeun layar bubuka FlowInk',

  flowchart: 'Flowchart',
  mindMap: 'Mind Map',
  undo: 'Bolaykeun',
  redo: 'Balikan',
  canvasMode: 'Mode Kanvas',
  splitMode: 'Mode Bagi',
  shareLink: 'Bagikeun Tautan',
  templates: 'Citakan',
  export: 'Ékspor',
  options: 'Pilihan',
  collapseEditor: 'Tutup Éditor',
  showEditor: 'Buka Éditor',
  switchToDark: 'Ganti ka mode poék',
  switchToLight: 'Ganti ka mode caang',
  lightUi: 'UI Caang',
  darkUi: 'UI Poék',
  language: 'Basa',
  diagramOptions: 'Pilihan Diagram',
  modeLabel: 'Mode',
  layoutDirection: 'Arah Tata Letak',
  topToBottom: 'Luhur ka Handap',
  leftToRight: 'Kénca ka Katuhu',
  edgeRouting: 'Gaya Garis',
  orthogonal: 'Siku',
  curved: 'Lengkung',
  straight: 'Lempeng',
  diagramTheme: 'Téma Diagram',
  customCanvasFill: 'Warna Latar Kanvas',
  transparentBg: 'Latar Transparan',
  reset: 'Balikeun',
  starterTemplates: 'Citakan Mimiti',

  flowchartSyntax: 'Sintaks Flowchart',
  mindMapOutline: 'Rangka Mind Map',
  nodeSingular: 'simpul',
  nodePlural: 'simpul',
  linkSingular: 'garis',
  linkPlural: 'garis',
  syntax: 'Sintaks',
  closeGuide: 'Tutup Pituduh',
  copyAiPrompt: 'Salin Prompt AI',
  shapesHeading: '8 Wangun (atawa teks biasa)',
  connectorsHeading: 'Panyambung',
  smartTipsHeading: 'Wangun Otomatis & Mermaid',
  smartTipsBody:
    'Teks biasa langsung jalan: tungtung "?" jadi ketupat, Mulai/Selesai jadi kapsul, jeung DB/Database jadi silinder. Flowchart Mermaid ogé bisa langsung ditémpél.',
  outlineRulesHeading: 'Aturan Daptar Indentasi',
  outlineRulesBody:
    'Tulis topik utama dina baris kahiji. Pencét Tab atawa tambah 2 spasi pikeun nyieun cabang di handapeunana.',
  syntaxIssueSingular: 'Kasalahan Sintaks',
  syntaxIssuePlural: 'Kasalahan Sintaks',
  linePrefix: 'Baris',

  snapGrid: 'Témpél Grid',
  resetLayout: 'Reset Tata Letak',
  zoomOut: 'Leutikan',
  zoomIn: 'Gedéan',
  fit: 'Pas',
  fitToScreen: 'Paskeun ka Layar',
  miniMap: 'Peta Leutik',
  hideMiniMap: 'Sumputkeun Peta Leutik',
  showMiniMap: 'Témbongkeun Peta Leutik',
  toolSelect: 'Pilih',
  toolPan: 'Gésér',
  toolAddShape: 'Tambah Wangun',
  toolConnect: 'Sambungkeun',
  toolAddGroup: 'Tambah Grup',
  duplicate: 'Duplikat',
  deleteLabel: 'Hapus',
  clickCanvasToPlaceShape: 'Klik kanvas pikeun nempatkeun wangun',
  dragPortToConnect: 'Sered ti titik simpul ka simpul séjén',
  clickCanvasToPlaceGroup: 'Klik kanvas pikeun nempatkeun kotak grup',

  alignLeft: 'Rata Kénca',
  alignCenterH: 'Rata Tengah Horizontal',
  alignRight: 'Rata Katuhu',
  alignTop: 'Rata Luhur',
  alignMiddleV: 'Rata Tengah Vertikal',
  alignBottom: 'Rata Handap',
  distributeH: 'Sebar Horizontal',
  distributeV: 'Sebar Vertikal',
  selectedCount: 'kapilih',

  nodeStyleTitle: 'Gaya Simpul',
  shapeLabel: 'Wangun',
  fillColor: 'Warna Eusi',
  borderColor: 'Warna Sisi',
  borderWidth: 'Kandelna Garis',
  textColor: 'Warna Teks',
  resetNodeStyle: 'Reset Gaya Simpul',
  resetNodeSize: 'Reset Ukuran',
  deleteNode: 'Hapus Simpul',
  connectorStyleTitle: 'Gaya Panyambung',
  edgeLabel: 'Labél Garis',
  optionalLabel: 'Labél opsional',
  apply: 'Larapkeun',
  linePattern: 'Pola Garis',
  patternSolid: 'Pinuh',
  patternDashed: 'Pegat',
  patternDotted: 'Titik',
  patternThick: 'Kandel',
  arrowheadMode: 'Arah Panah',
  arrowEnd: 'Hiji Arah',
  arrowBoth: 'Dua Arah',
  arrowNone: 'Tanpa Panah',
  strokeColor: 'Warna Garis',
  reverseDirection: 'Balikkeun Arah',
  resetConnectorStyle: 'Reset Gaya Garis',
  deleteConnector: 'Hapus Garis',
  groupStyleTitle: 'Kotak Grup',
  groupName: 'Ngaran Grup',
  groupTint: 'Warna Aksén',
  deleteGroup: 'Hapus Grup',

  emptyTitle: 'Kanvas masih kosong',
  emptyDescription:
    'Ketik alur flowchart atawa daptar mind map dina éditor, atawa muat citakan mimiti di handap ieu.',
  loadUserAuth: 'Muat Alur Login',
  loadStudyMindMap: 'Muat Peta Diajar',

  exportAndBackup: 'Ékspor & Cadangan',
  projectTab: 'Proyék',
  nothingToPreview: 'Acan aya pratinjau. Tambahkeun simpul dina éditor.',
  resolutionScale: 'Skala Résolusi',
  jpgQuality: 'Kualitas JPG',
  pdfHint:
    'Nyaluyukeun diagram kana kertas A4 kalawan margin citak anu rapih.',
  jsonHint:
    'Simpen cadangan lengkep eusi kode sintaks, posisi simpul, ukuran, kotak grup, warna, jeung setélan tata letak.',
  exportProjectJson: 'Ékspor Proyék (.json)',
  importProjectJson: 'Impor Proyék (.json)',
  renderingPrefix: 'Ngolah',
  copyPng: 'Salin PNG',
  copySvgCode: 'Salin Kode SVG',

  editorTab: 'Éditor',
  canvasTab: 'Kanvas',

  toastRestoredLayout: 'Tata letak otomatis geus dibalikeun.',
  toastCanvasCleared: 'Kanvas geus diberesihan.',
  toastLoadedTemplate: 'Muka',
  toastCopiedAiPrompt: 'Prompt AI geus disalin.',
  toastShareCopied: 'Tautan bagi geus disalin.',
  toastShareCopiedLong:
    'Tautan disalin (leuwih ti 6.000 karakter; paké ékspor .json pikeun diagram gedé).',
  toastShareCorrupted: 'Data tautan ruksak. Muka ruang gawé lokal.',
  toastMermaidImported: 'Diagram Mermaid dirobah ka sintaks FlowInk.',
  toastGroupAdded: 'Kotak grup ditambahkeun.',
  toastDuplicated: 'Élemén kapilih diduplikat.',
  toastReversedEdge: 'Arah panah dibalikkeun.',
  toastExportedJson: 'Cadangan proyék diékspor (.json).',
  toastLoadedJson: 'Cadangan proyék dimuat.',
  toastCopiedPng: 'Gambar PNG disalin.',
  toastCopiedSvg: 'Kode SVG disalin.',
  toastAddNodeFirst: 'Tambahkeun sahenteuna hiji simpul saméméh ékspor.',
};

const KO: BaseTranslationStrings = {
  coverTagline: '구조를 쓰면 도식이 그려집니다.',
  coverDescription:
    '일반 텍스트, Mermaid 구문, 들여쓰기 목록을 브라우저에서 바로 깔끔한 순서도와 마인드맵으로 변환하세요.',
  openWorkspace: '작업 공간 열기',
  skipIntroNextTime: '다음부터 시작 화면 건너뛰기',
  replayCoverTooltip: 'FlowInk 시작 화면 보기',

  flowchart: '순서도',
  mindMap: '마인드맵',
  undo: '실행 취소',
  redo: '다시 실행',
  canvasMode: '캔버스 모드',
  splitMode: '분할 모드',
  shareLink: '링크 공유',
  templates: '템플릿',
  export: '내보내기',
  options: '옵션',
  collapseEditor: '편집기 접기',
  showEditor: '편집기 보기',
  switchToDark: '다크 모드로 전환',
  switchToLight: '라이트 모드로 전환',
  lightUi: '라이트 UI',
  darkUi: '다크 UI',
  language: '언어',
  diagramOptions: '다이어그램 옵션',
  modeLabel: '모드',
  layoutDirection: '배치 방향',
  topToBottom: '위에서 아래로',
  leftToRight: '왼쪽에서 오른쪽으로',
  edgeRouting: '연결선 스타일',
  orthogonal: '직각',
  curved: '곡선',
  straight: '직선',
  diagramTheme: '다이어그램 테마',
  customCanvasFill: '캔버스 배경색',
  transparentBg: '투명 배경',
  reset: '초기화',
  starterTemplates: '기본 템플릿',

  flowchartSyntax: '순서도 구문',
  mindMapOutline: '마인드맵 개요',
  nodeSingular: '노드',
  nodePlural: '노드',
  linkSingular: '연결',
  linkPlural: '연결',
  syntax: '구문 안내',
  closeGuide: '안내 닫기',
  copyAiPrompt: 'AI 프롬프트 복사',
  shapesHeading: '8가지 도형 (일반 텍스트 가능)',
  connectorsHeading: '연결선',
  smartTipsHeading: '자동 도형 및 Mermaid 지원',
  smartTipsBody:
    '괄호 없이 입력해도 됩니다. "?"로 끝나면 마름모, Start/End는 타원, DB/Database는 실린더로 자동 변환되며 Mermaid 순서도도 붙여넣을 수 있습니다.',
  outlineRulesHeading: '들여쓰기 개요 규칙',
  outlineRulesBody:
    '첫 줄에 중심 주제를 적고 Tab 또는 공백 2칸으로 하위 가지를 만드세요.',
  syntaxIssueSingular: '구문 오류',
  syntaxIssuePlural: '구문 오류',
  linePrefix: '줄',

  snapGrid: '격자 맞춤',
  resetLayout: '배치 초기화',
  zoomOut: '축소',
  zoomIn: '확대',
  fit: '맞춤',
  fitToScreen: '화면에 맞추기',
  miniMap: '미니맵',
  hideMiniMap: '미니맵 숨기기',
  showMiniMap: '미니맵 표시',
  toolSelect: '선택',
  toolPan: '이동',
  toolAddShape: '도형 추가',
  toolConnect: '선 연결',
  toolAddGroup: '그룹 추가',
  duplicate: '복제',
  deleteLabel: '삭제',
  clickCanvasToPlaceShape: '캔버스를 클릭해 도형 배치',
  dragPortToConnect: '노드 포트에서 다른 노드로 드래그',
  clickCanvasToPlaceGroup: '캔버스를 클릭해 그룹 상자 배치',

  alignLeft: '왼쪽 정렬',
  alignCenterH: '가로 가운데 정렬',
  alignRight: '오른쪽 정렬',
  alignTop: '위쪽 정렬',
  alignMiddleV: '세로 가운데 정렬',
  alignBottom: '아래쪽 정렬',
  distributeH: '가로 균등 분배',
  distributeV: '세로 균등 분배',
  selectedCount: '선택됨',

  nodeStyleTitle: '노드 스타일',
  shapeLabel: '도형',
  fillColor: '채우기 색상',
  borderColor: '테두리 색상',
  borderWidth: '테두리 두께',
  textColor: '글자 색상',
  resetNodeStyle: '노드 스타일 초기화',
  resetNodeSize: '크기 초기화',
  deleteNode: '노드 삭제',
  connectorStyleTitle: '연결선 스타일',
  edgeLabel: '연결선 라벨',
  optionalLabel: '선택 라벨',
  apply: '적용',
  linePattern: '선 패턴',
  patternSolid: '실선',
  patternDashed: '파선',
  patternDotted: '점선',
  patternThick: '굵은 선',
  arrowheadMode: '화살표 방향',
  arrowEnd: '끝 화살표',
  arrowBoth: '양방향',
  arrowNone: '화살표 없음',
  strokeColor: '선 색상',
  reverseDirection: '방향 반전',
  resetConnectorStyle: '연결선 초기화',
  deleteConnector: '연결선 삭제',
  groupStyleTitle: '그룹 상자',
  groupName: '그룹 이름',
  groupTint: '강조 색조',
  deleteGroup: '그룹 삭제',

  emptyTitle: '캔버스가 비어 있습니다',
  emptyDescription:
    '편집기에 순서도 구문이나 마인드맵을 입력하거나 아래 기본 템플릿을 불러오세요.',
  loadUserAuth: '인증 흐름 불러오기',
  loadStudyMindMap: '학습 마인드맵 불러오기',

  exportAndBackup: '내보내기 및 백업',
  projectTab: '프로젝트',
  nothingToPreview: '미리 볼 항목이 없습니다. 편집기에 노드를 추가하세요.',
  resolutionScale: '해상도 배율',
  jpgQuality: 'JPG 품질',
  pdfHint: '다이어그램을 A4 용지에 균형 잡힌 여백으로 자동 맞춤합니다.',
  jsonHint:
    '구문 코드, 노드 위치와 크기, 그룹 상자, 사용자 색상, 배치 설정을 모두 백업합니다.',
  exportProjectJson: '프로젝트 내보내기 (.json)',
  importProjectJson: '프로젝트 가져오기 (.json)',
  renderingPrefix: '렌더링 중',
  copyPng: 'PNG 복사',
  copySvgCode: 'SVG 코드 복사',

  editorTab: '편집기',
  canvasTab: '캔버스',

  toastRestoredLayout: '자동 배치를 복원했습니다.',
  toastCanvasCleared: '캔버스를 비웠습니다.',
  toastLoadedTemplate: '불러옴:',
  toastCopiedAiPrompt: 'AI 프롬프트 템플릿을 클립보드에 복사했습니다.',
  toastShareCopied: '공유 링크를 클립보드에 복사했습니다.',
  toastShareCopiedLong:
    '공유 링크를 복사했습니다 (URL이 6,000자를 넘습니다. 큰 다이어그램은 .json 백업을 권장합니다).',
  toastShareCorrupted: '공유 링크 데이터를 읽을 수 없어 기존 작업을 불러왔습니다.',
  toastMermaidImported: 'Mermaid 다이어그램을 FlowInk 구문으로 변환했습니다.',
  toastGroupAdded: '그룹 상자를 추가했습니다.',
  toastDuplicated: '선택한 항목을 복제했습니다.',
  toastReversedEdge: '연결선 방향을 반전했습니다.',
  toastExportedJson: '프로젝트 백업을 내보냈습니다 (.json).',
  toastLoadedJson: '프로젝트 백업을 불러왔습니다.',
  toastCopiedPng: 'PNG 이미지를 클립보드에 복사했습니다.',
  toastCopiedSvg: 'SVG 코드를 클립보드에 복사했습니다.',
  toastAddNodeFirst: '내보내기 전에 노드를 하나 이상 추가하세요.',
};

const JA: BaseTranslationStrings = {
  coverTagline: '書くだけで、図が整う。',
  coverDescription:
    'プレーンテキスト、Mermaid記法、インデント箇条書きから、ブラウザ内で即座にフローチャートとマインドマップを作成できます。',
  openWorkspace: 'ワークスペースを開く',
  skipIntroNextTime: '次回からイントロをスキップ',
  replayCoverTooltip: 'FlowInkカバー画面を表示',

  flowchart: 'フローチャート',
  mindMap: 'マインドマップ',
  undo: '元に戻す',
  redo: 'やり直す',
  canvasMode: 'キャンバスモード',
  splitMode: '分割モード',
  shareLink: '共有リンク',
  templates: 'テンプレート',
  export: '書き出し',
  options: 'オプション',
  collapseEditor: 'エディタを閉じる',
  showEditor: 'エディタを表示',
  switchToDark: 'ダークモードに切替',
  switchToLight: 'ライトモードに切替',
  lightUi: 'ライトUI',
  darkUi: 'ダークUI',
  language: '言語',
  diagramOptions: '図のオプション',
  modeLabel: 'モード',
  layoutDirection: '配置方向',
  topToBottom: '上から下',
  leftToRight: '左から右',
  edgeRouting: '線のスタイル',
  orthogonal: '直角',
  curved: '曲線',
  straight: '直線',
  diagramTheme: '図のテーマ',
  customCanvasFill: '背景色カスタム',
  transparentBg: '背景を透過',
  reset: 'リセット',
  starterTemplates: 'テンプレート集',

  flowchartSyntax: 'フローチャート記法',
  mindMapOutline: 'マインドマップ構成',
  nodeSingular: 'ノード',
  nodePlural: 'ノード',
  linkSingular: 'リンク',
  linkPlural: 'リンク',
  syntax: '記法ガイド',
  closeGuide: 'ガイドを閉じる',
  copyAiPrompt: 'AIプロンプトをコピー',
  shapesHeading: '8種の図形 (括弧なしも可)',
  connectorsHeading: 'コネクタ',
  smartTipsHeading: '自動図形推定とMermaid対応',
  smartTipsBody:
    '括弧なしでも自動推定されます。末尾が"?"でひし形、Start/Endで角丸、DB/Databaseで円柱になります。Mermaid形式の貼り付けにも対応します。',
  outlineRulesHeading: 'インデント構成ルール',
  outlineRulesBody:
    '1行目に中心トピックを書き、Tabまたはスペース2個で子ブランチを作成します。',
  syntaxIssueSingular: '構文エラー',
  syntaxIssuePlural: '構文エラー',
  linePrefix: '行',

  snapGrid: 'グリッド吸着',
  resetLayout: '配置をリセット',
  zoomOut: '縮小',
  zoomIn: '拡大',
  fit: '全体',
  fitToScreen: '画面に合わせる',
  miniMap: 'ミニマップ',
  hideMiniMap: 'ミニマップを隠す',
  showMiniMap: 'ミニマップを表示',
  toolSelect: '選択',
  toolPan: '移動',
  toolAddShape: '図形を追加',
  toolConnect: '線で接続',
  toolAddGroup: 'グループ追加',
  duplicate: '複製',
  deleteLabel: '削除',
  clickCanvasToPlaceShape: 'キャンバスをクリックして図形を配置',
  dragPortToConnect: 'ノードのポートから別ノードへドラッグ',
  clickCanvasToPlaceGroup: 'キャンバスをクリックしてグループ枠を配置',

  alignLeft: '左揃え',
  alignCenterH: '水平中央揃え',
  alignRight: '右揃え',
  alignTop: '上揃え',
  alignMiddleV: '垂直中央揃え',
  alignBottom: '下揃え',
  distributeH: '水平方向に均等配置',
  distributeV: '垂直方向に均等配置',
  selectedCount: '件選択中',

  nodeStyleTitle: 'ノードスタイル',
  shapeLabel: '図形',
  fillColor: '塗りつぶし',
  borderColor: '枠線の色',
  borderWidth: '枠線の太さ',
  textColor: '文字色',
  resetNodeStyle: 'スタイルをリセット',
  resetNodeSize: 'サイズをリセット',
  deleteNode: 'ノードを削除',
  connectorStyleTitle: 'コネクタスタイル',
  edgeLabel: '線のラベル',
  optionalLabel: '任意ラベル',
  apply: '適用',
  linePattern: '線の種類',
  patternSolid: '実線',
  patternDashed: '破線',
  patternDotted: '点線',
  patternThick: '太線',
  arrowheadMode: '矢印の向き',
  arrowEnd: '片方向',
  arrowBoth: '双方向',
  arrowNone: '矢印なし',
  strokeColor: '線の色',
  reverseDirection: '向きを反転',
  resetConnectorStyle: '線のスタイルをリセット',
  deleteConnector: 'コネクタを削除',
  groupStyleTitle: 'グループ枠',
  groupName: 'グループ名',
  groupTint: 'アクセント色',
  deleteGroup: 'グループを削除',

  emptyTitle: 'キャンバスが空です',
  emptyDescription:
    'エディタにフローチャートやマインドマップを入力するか、下のテンプレートを読み込んでください。',
  loadUserAuth: '認証フローを読み込む',
  loadStudyMindMap: '学習マインドマップを読み込む',

  exportAndBackup: '書き出しとバックアップ',
  projectTab: 'プロジェクト',
  nothingToPreview: 'プレビューがありません。エディタでノードを追加してください。',
  resolutionScale: '解像度倍率',
  jpgQuality: 'JPG品質',
  pdfHint: 'A4用紙(縦または横)に適切な余白で自動フィットして出力します。',
  jsonHint:
    '記法コード、ノードの位置・サイズ、グループ枠、カスタム配色、レイアウト設定を丸ごと保存します。',
  exportProjectJson: 'プロジェクトを書き出し (.json)',
  importProjectJson: 'プロジェクトを読み込み (.json)',
  renderingPrefix: '書き出し中',
  copyPng: 'PNGをコピー',
  copySvgCode: 'SVGコードをコピー',

  editorTab: 'エディタ',
  canvasTab: 'キャンバス',

  toastRestoredLayout: '自動レイアウトを復元しました。',
  toastCanvasCleared: 'キャンバスをクリアしました。',
  toastLoadedTemplate: '読み込み完了:',
  toastCopiedAiPrompt: 'AIプロンプトをクリップボードにコピーしました。',
  toastShareCopied: '共有リンクをクリップボードにコピーしました。',
  toastShareCopiedLong:
    '共有リンクをコピーしました (6,000文字を超えています。大きな図は.json保存をおすすめします)。',
  toastShareCorrupted: '共有リンクを読み込めませんでした。ローカル作業を表示します。',
  toastMermaidImported: 'Mermaid図をFlowInk記法に変換しました。',
  toastGroupAdded: 'グループ枠を追加しました。',
  toastDuplicated: '選択項目を複製しました。',
  toastReversedEdge: 'コネクタの向きを反転しました。',
  toastExportedJson: 'プロジェクトを書き出しました (.json)。',
  toastLoadedJson: 'プロジェクトを読み込みました。',
  toastCopiedPng: 'PNG画像をクリップボードにコピーしました。',
  toastCopiedSvg: 'SVGコードをクリップボードにコピーしました。',
  toastAddNodeFirst: '書き出す前にノードを1つ以上追加してください。',
};

export const TRANSLATIONS: Record<LanguageCode, TranslationStrings> = {
  en: { ...EN, ...NEW_FEATURE_TRANSLATIONS.en, ...V5_TRANSLATIONS.en, ...V7_TRANSLATIONS.en },
  id: { ...ID, ...NEW_FEATURE_TRANSLATIONS.id, ...V5_TRANSLATIONS.id, ...V7_TRANSLATIONS.id },
  jv: { ...JV, ...NEW_FEATURE_TRANSLATIONS.jv, ...V5_TRANSLATIONS.jv, ...V7_TRANSLATIONS.jv },
  su: { ...SU, ...NEW_FEATURE_TRANSLATIONS.su, ...V5_TRANSLATIONS.su, ...V7_TRANSLATIONS.su },
  ms: { ...EXTRA_LANGUAGE_BASE.ms, ...NEW_FEATURE_TRANSLATIONS.ms, ...V5_TRANSLATIONS.ms, ...V7_TRANSLATIONS.ms },
  ko: { ...KO, ...NEW_FEATURE_TRANSLATIONS.ko, ...V5_TRANSLATIONS.ko, ...V7_TRANSLATIONS.ko },
  ja: { ...JA, ...NEW_FEATURE_TRANSLATIONS.ja, ...V5_TRANSLATIONS.ja, ...V7_TRANSLATIONS.ja },
  zh: { ...EXTRA_LANGUAGE_BASE.zh, ...NEW_FEATURE_TRANSLATIONS.zh, ...V5_TRANSLATIONS.zh, ...V7_TRANSLATIONS.zh },
  es: { ...EXTRA_LANGUAGE_BASE.es, ...NEW_FEATURE_TRANSLATIONS.es, ...V5_TRANSLATIONS.es, ...V7_TRANSLATIONS.es },
  fr: { ...EXTRA_LANGUAGE_BASE.fr, ...NEW_FEATURE_TRANSLATIONS.fr, ...V5_TRANSLATIONS.fr, ...V7_TRANSLATIONS.fr },
  de: { ...EXTRA_LANGUAGE_BASE.de, ...NEW_FEATURE_TRANSLATIONS.de, ...V5_TRANSLATIONS.de, ...V7_TRANSLATIONS.de },
  ar: { ...EXTRA_LANGUAGE_BASE.ar, ...NEW_FEATURE_TRANSLATIONS.ar, ...V5_TRANSLATIONS.ar, ...V7_TRANSLATIONS.ar },
};

export function getTranslations(lang: LanguageCode): TranslationStrings {
  return TRANSLATIONS[lang] ?? TRANSLATIONS.en;
}

export const AI_PROMPT_TEMPLATE = buildFlowInkAiPrompt();
