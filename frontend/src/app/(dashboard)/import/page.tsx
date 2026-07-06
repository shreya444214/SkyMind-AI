'use client';

import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  UploadCloud, 
  Database, 
  ArrowRight, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  Play, 
  Trash2, 
  FileSpreadsheet,
  Clock,
  History,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Types
type DatasetType = 'Flights' | 'Passengers' | 'Crew' | 'Feedback' | 'Maintenance';

interface ImportLog {
  id: string;
  filename: string;
  date: string;
  rowsLoaded: number;
  status: 'Completed' | 'Partial Failure' | 'Failed';
  operator: string;
  datasetType: DatasetType;
}

// Initial Import History Logs
const INITIAL_LOGS: ImportLog[] = [
  {
    id: "log-1",
    filename: "crew_roster_v2.csv",
    date: "2026-06-25 10:32",
    rowsLoaded: 124,
    status: "Completed",
    operator: "Tariq Mansour",
    datasetType: "Crew"
  },
  {
    id: "log-2",
    filename: "feedback_survey_q2.csv",
    date: "2026-06-20 14:15",
    rowsLoaded: 848,
    status: "Partial Failure", // some rows rejected
    operator: "Sarah Jenkins",
    datasetType: "Feedback"
  },
  {
    id: "log-3",
    filename: "flights_may_archive.csv",
    date: "2026-05-30 09:00",
    rowsLoaded: 1420,
    status: "Completed",
    operator: "Admin Dispatcher",
    datasetType: "Flights"
  }
];

import { useTenantStore } from '@/store/tenantStore';

// Schema Target Fields Map
const SCHEMA_TARGETS: Record<DatasetType, string[]> = {
  Flights: ['flight_number', 'airline', 'aircraft_id', 'departure_airport', 'arrival_airport', 'scheduled_departure', 'scheduled_arrival', 'capacity'],
  Passengers: ['full_name', 'email', 'phone', 'passport_id', 'loyalty_level', 'miles_accrued'],
  Crew: ['crew_name', 'role', 'position', 'languages_spoken', 'duty_hours_month'],
  Feedback: ['passenger_name', 'rating_score', 'sentiment_label', 'testimonial_text', 'flight_code'],
  Maintenance: ['aircraft_registration', 'inspection_task', 'checklist_category', 'due_date_utc', 'work_status']
};

export default function ETLImportWizardPage() {
  const { currentTenant } = useTenantStore();
  const [historyLogs, setHistoryLogs] = useState<ImportLog[]>(INITIAL_LOGS);

  // Demo CSV columns and rows for preview dynamically matching current tenant
  const DEMO_CSV_DATA: Record<DatasetType, { columns: string[]; rows: string[][] }> = {
    Flights: {
      columns: ['flightNo', 'carrier', 'aircraft', 'originCode', 'destCode', 'depTime', 'arrTime', 'maxSeats'],
      rows: [
        [`${currentTenant.code}101`, currentTenant.name, 'A350-900', currentTenant.hub, 'LHR', '2026-07-01T07:15:00Z', '2026-07-01T14:20:00Z', '283'],
        [`${currentTenant.code}702`, currentTenant.name, 'A380-800', 'JFK', currentTenant.hub, '2026-07-01T12:45:00Z', '2026-07-02T05:55:00Z', '517'],
        [`${currentTenant.code}039`, currentTenant.name, 'B777-300ER', currentTenant.hub, 'CDG', '2026-07-02T15:00:00Z', '2026-07-02T21:10:00Z', '358'],
        [`${currentTenant.code}944`, currentTenant.name, 'B787-9', currentTenant.hub, 'SIN', '2026-07-03T02:10:00Z', '2026-07-03T11:40:00Z', '254'],
      ]
    },
    Passengers: {
      columns: ['fullName', 'emailAddress', 'mobilePhone', 'passportNumber', 'privilegeTier', 'totalMiles'],
      rows: [
        ['Aisha Al-Thani', 'aisha.althani@qatar.net.qa', '+974 5554 3210', 'QA987211', 'Platinum', '342150'],
        ['Marcus Aurelius Vance', 'marcus.vance@vancetech.com', '+1 212 555 0199', 'US4481029', 'Gold', '185400'],
        ['Fatima Al-Sayed', 'f.alsayed@edu.qa', '+974 6601 9922', 'QA112283', 'Silver', '62300'],
        ['Yuki Tanaka', 'yuki.tanaka@tokyocorp.jp', '+81 90 1234 5678', 'JP8802914', 'Platinum', '452900'],
      ]
    },
    Crew: {
      columns: ['name', 'department', 'title', 'languages', 'monthlyHours'],
      rows: [
        ['Capt. Khalid Al-Jaber', 'Pilot', 'Captain', 'Arabic;English;French', '82'],
        ['F/O Fatima Al-Sayed', 'Pilot', 'First Officer', 'Arabic;English', '94'],
        ['Senior Purser Mariam Al-Khalf', 'Cabin Crew', 'Senior Purser', 'Arabic;English;German', '108'],
      ]
    },
    Feedback: {
      columns: ['pax', 'stars', 'sentiment', 'text', 'flight'],
      rows: [
        ['Aisha Al-Thani', '5', 'Positive', `The ${currentTenant.name} cabin layout is spectacular.`, `${currentTenant.code}101`],
        ['Marcus Vance', '4', 'Positive', 'Attentive crew, minor lounge crowding.', `${currentTenant.code}702`],
      ]
    },
    Maintenance: {
      columns: ['airframe', 'taskDescription', 'checkCategory', 'deadline', 'workstate'],
      rows: [
        [`${currentTenant.code}-101`, 'Main Engine Blade Inspection', 'Engine Overhaul', '2026-07-10', 'In Progress'],
        [`${currentTenant.code}-102`, 'Pneumatics Seal Gaskets Check', 'A-Check', '2026-08-15', 'Scheduled'],
      ]
    }
  };
  
  // ETL Wizard Steps
  const [selectedDataset, setSelectedDataset] = useState<DatasetType>('Flights');
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string } | null>(null);
  
  // Mapping State (maps CSV column name to Schema field name)
  const [columnMappings, setColumnMappings] = useState<Record<string, string>>({});

  // Ingestion Execution states
  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestionProgress, setIngestionProgress] = useState(0);
  const [recordsScanned, setRecordsScanned] = useState(0);
  const [duplicatesCount, setDuplicatesCount] = useState(0);
  const [syntaxErrorsCount, setSyntaxErrorsCount] = useState(0);
  const [missingFieldsCount, setMissingFieldsCount] = useState(0);
  const [showReport, setShowReport] = useState(false);

  // Initialize mapping when dataset changes
  useEffect(() => {
    const csv = DEMO_CSV_DATA[selectedDataset];
    const targets = SCHEMA_TARGETS[selectedDataset];
    const newMappings: Record<string, string> = {};
    
    // Auto-map based on index matching or simple text match
    csv.columns.forEach((col, idx) => {
      if (targets[idx]) {
        newMappings[col] = targets[idx];
      } else {
        newMappings[col] = 'ignore';
      }
    });
    setColumnMappings(newMappings);
    setShowReport(false);
    setIsIngesting(false);
  }, [selectedDataset]);

  // Load a demo CSV file automatically
  const handleLoadDemoCSV = () => {
    setUploadedFile({
      name: `${selectedDataset.toLowerCase()}_ingestion_manifest.csv`,
      size: "42.5 KB"
    });
    setShowReport(false);
    setIsIngesting(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setUploadedFile({
      name: "custom_dataset_source.csv",
      size: "68.2 KB"
    });
    setShowReport(false);
    setIsIngesting(false);
  };

  // Run ETL ingestion simulation
  const handleRunIngestion = () => {
    if (!uploadedFile) return;

    setIsIngesting(true);
    setIngestionProgress(0);
    setRecordsScanned(0);
    setDuplicatesCount(0);
    setSyntaxErrorsCount(0);
    setMissingFieldsCount(0);
    setShowReport(false);

    // Simulate validation progress bar
    const totalRecords = selectedDataset === 'Flights' ? 450 : 180;
    const interval = setInterval(() => {
      setIngestionProgress(prev => {
        const next = prev + 8;
        
        // Accumulate details
        setRecordsScanned(Math.round((next / 100) * totalRecords));
        if (next === 32) setDuplicatesCount(3);
        if (next === 56) setMissingFieldsCount(2);
        if (next === 80) setSyntaxErrorsCount(1);

        if (next >= 100) {
          clearInterval(interval);
          setIsIngesting(false);
          setShowReport(true);
          
          // Add to log list
          const newLog: ImportLog = {
            id: `log-${Date.now()}`,
            filename: uploadedFile.name,
            date: new Date().toISOString().substring(0, 16).replace('T', ' '),
            rowsLoaded: totalRecords - 3, // subtract duplicates
            status: syntaxErrorsCount > 0 || missingFieldsCount > 0 ? "Partial Failure" : "Completed",
            operator: "OPS Manager (Antigravity)",
            datasetType: selectedDataset
          };
          setHistoryLogs(prevLogs => [newLog, ...prevLogs]);
          return 100;
        }
        return next;
      });
    }, 150);
  };

  // Reset file upload
  const handleClearFile = () => {
    setUploadedFile(null);
    setShowReport(false);
    setIsIngesting(false);
  };

  // Selected Schema targets list
  const targetsList = SCHEMA_TARGETS[selectedDataset];

  return (
    <div className="space-y-6">
      {/* ────────────────── Header ────────────────── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-white tracking-tight flex items-center gap-3">
            ETL Ingestion <span className="text-[#C5A871]">Center</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Premium data load pipeline. Validate schema alignments, match CSV headers, and trigger high-speed database uploads.
          </p>
        </div>
      </div>

      {/* ────────────────── Grid: Setup & Column Mapping ────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Upload & Dataset Schema Selector */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass rounded-2xl border border-white/5 bg-slate-900/40 p-6 space-y-6">
            
            {/* Step 1: Dataset schema Selector */}
            <div className="space-y-2">
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">1. Select Target Ingestion Database</label>
              <div className="relative">
                <Database className="absolute left-3 top-3 w-4 h-4 text-[#C5A871]" />
                <select
                  value={selectedDataset}
                  onChange={(e) => setSelectedDataset(e.target.value as DatasetType)}
                  className="w-full text-xs pl-9 pr-3 py-2.5 bg-slate-950/60 border border-white/5 rounded-xl text-white focus:outline-none focus:border-[#C5A871] transition-all"
                >
                  <option value="Flights">Flights Registry</option>
                  <option value="Passengers">Passengers Database</option>
                  <option value="Crew">Crew Roster</option>
                  <option value="Feedback">Customer Feedback Feed</option>
                  <option value="Maintenance">Aircraft Maintenance Logs</option>
                </select>
              </div>
            </div>

            {/* Step 2: Drag & drop upload zone */}
            <div className="space-y-2">
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">2. Upload Source Manifest</label>
              
              {!uploadedFile ? (
                <div 
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  className="border-2 border-dashed border-white/10 hover:border-[#C5A871]/40 rounded-2xl p-8 text-center bg-slate-950/40 cursor-pointer transition-all flex flex-col items-center justify-center space-y-3"
                >
                  <UploadCloud className="w-10 h-10 text-slate-600 animate-pulse" />
                  <div>
                    <span className="text-xs text-slate-300 font-bold block">Drag & drop CSV here</span>
                    <span className="text-[10px] text-slate-500 block mt-1">Accepts comma-separated values (.csv) files</span>
                  </div>
                  
                  <div className="flex flex-col gap-2 w-full pt-2">
                    <button
                      onClick={() => setUploadedFile({ name: "flights_june_incoming.csv", size: "38.2 KB" })}
                      className="text-[10px] font-bold text-slate-300 hover:text-white bg-white/5 border border-white/5 py-2 rounded-xl transition-all cursor-pointer"
                    >
                      Choose file
                    </button>
                    <button 
                      onClick={handleLoadDemoCSV}
                      className="text-[9px] font-bold text-[#C5A871] hover:underline cursor-pointer"
                    >
                      Load demo {selectedDataset} CSV template
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-950/80 border border-white/5 p-4 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-[#8D1B3D]/10 rounded-lg flex items-center justify-center">
                      <FileSpreadsheet className="w-5 h-5 text-[#8D1B3D]" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-white truncate max-w-[150px]">{uploadedFile.name}</p>
                      <span className="text-[10px] text-slate-500 block">{uploadedFile.size}</span>
                    </div>
                  </div>
                  <button 
                    onClick={handleClearFile}
                    className="p-1 rounded bg-white/5 text-slate-400 hover:text-white transition-all cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Run Ingestion Action Button */}
            {uploadedFile && (
              <button
                onClick={handleRunIngestion}
                disabled={isIngesting}
                className="w-full btn-primary flex items-center justify-center gap-2 text-xs py-3 cursor-pointer"
              >
                {isIngesting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Validating CSV schema...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Trigger ETL Ingestion Pipeline
                  </>
                )}
              </button>
            )}

          </div>
        </div>

        {/* Right Columns (2/3): Columns Mapping UI & Previews */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Mapping & CSV Preview Grid */}
          <div className="glass rounded-2xl border border-white/5 bg-slate-900/40 p-6 space-y-6">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">3. Column Alignment & Field Mapping</h3>
              <p className="text-[11px] text-slate-400 mt-1">Specify how column headers in your uploaded CSV translate to target database fields.</p>
            </div>

            {/* Table layout displaying row preview and mapping drop boxes above */}
            <div className="overflow-x-auto border border-white/5 rounded-xl bg-slate-950/40">
              <table className="w-full border-collapse text-left text-xs min-w-[650px]">
                <thead>
                  {/* Row 1: Dropdown selectors for mapping */}
                  <tr className="border-b border-white/5 bg-[#8D1B3D]/5">
                    {DEMO_CSV_DATA[selectedDataset].columns.map((colHeader) => (
                      <th key={`map-${colHeader}`} className="p-3">
                        <div className="space-y-1">
                          <span className="text-[8px] uppercase tracking-wider font-extrabold text-[#C5A871] block">Maps to database:</span>
                          <select
                            value={columnMappings[colHeader] || 'ignore'}
                            onChange={(e) => setColumnMappings({ ...columnMappings, [colHeader]: e.target.value })}
                            className="bg-slate-950 border border-white/10 text-[10px] rounded px-1.5 py-1 text-white focus:outline-none focus:border-[#C5A871] w-full"
                          >
                            <option value="ignore">❌ Ignore Column</option>
                            {targetsList.map(tgt => (
                              <option key={tgt} value={tgt}>{tgt}</option>
                            ))}
                          </select>
                        </div>
                      </th>
                    ))}
                  </tr>
                  {/* Row 2: CSV Original Header name */}
                  <tr className="border-b border-white/5 bg-slate-900/40">
                    {DEMO_CSV_DATA[selectedDataset].columns.map((colHeader) => (
                      <th key={`head-${colHeader}`} className="p-3 text-[10px] text-slate-400 font-mono font-bold">
                        {colHeader}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {DEMO_CSV_DATA[selectedDataset].rows.map((rowArr, rowIdx) => (
                    <tr key={`row-${rowIdx}`} className="border-b border-white/5 last:border-0 text-slate-400">
                      {rowArr.map((cell, cellIdx) => (
                        <td key={`cell-${cellIdx}`} className="p-3 font-sans max-w-[120px] truncate" title={cell}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center gap-2 bg-slate-950/40 p-3 rounded-xl border border-white/5 text-[10px] text-slate-500">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>Table shows the first 5 records of the CSV template for validation preview. Adjust mapping dropdowns as needed.</span>
            </div>
          </div>

          {/* Validation Progress & Ingestion Quality Report (Simulated) */}
          <AnimatePresence>
            {(isIngesting || showReport) && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 15 }}
                className="glass rounded-2xl border border-white/5 bg-slate-900/40 p-6 space-y-6"
              >
                
                {/* Validation progress bar */}
                {isIngesting && (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-white flex items-center gap-1.5">
                        <RefreshCw className="w-4 h-4 text-[#C5A871] animate-spin" />
                        Scanning database constraints & syntaxes...
                      </span>
                      <span className="font-mono font-semibold text-slate-300">{ingestionProgress}%</span>
                    </div>
                    <div className="h-2 bg-slate-950 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#8D1B3D] to-[#C5A871] transition-all duration-150" style={{ width: `${ingestionProgress}%` }} />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                      <div className="bg-slate-950/40 p-2.5 rounded-xl border border-white/5 text-center">
                        <span className="text-[9px] text-slate-500 uppercase block font-bold">Scanned Rows</span>
                        <span className="font-mono text-sm font-bold text-white mt-1 block">{recordsScanned}</span>
                      </div>
                      <div className="bg-slate-950/40 p-2.5 rounded-xl border border-white/5 text-center">
                        <span className="text-[9px] text-slate-500 uppercase block font-bold">Duplicates</span>
                        <span className="font-mono text-sm font-bold text-amber-400 mt-1 block">{duplicatesCount}</span>
                      </div>
                      <div className="bg-slate-950/40 p-2.5 rounded-xl border border-white/5 text-center">
                        <span className="text-[9px] text-slate-500 uppercase block font-bold">Syntax Errors</span>
                        <span className="font-mono text-sm font-bold text-rose-400 mt-1 block">{syntaxErrorsCount}</span>
                      </div>
                      <div className="bg-slate-950/40 p-2.5 rounded-xl border border-white/5 text-center">
                        <span className="text-[9px] text-slate-500 uppercase block font-bold">Missing Fields</span>
                        <span className="font-mono text-sm font-bold text-[#C5A871] mt-1 block">{missingFieldsCount}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Ingestion Quality Report */}
                {showReport && (
                  <div className="space-y-6">
                    <div className="border-b border-white/5 pb-4">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ETL Ingestion Quality Report
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-1">Quality analysis generated by automated validator engine.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                      
                      {/* Quality Radial Gauge */}
                      <div className="flex flex-col items-center space-y-2">
                        <div className="relative w-24 h-24">
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                            <path
                              className="text-slate-800"
                              strokeWidth="3"
                              stroke="currentColor"
                              fill="none"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                            <path
                              className="text-emerald-400"
                              strokeWidth="3"
                              strokeDasharray="98, 100"
                              strokeLinecap="round"
                              stroke="currentColor"
                              fill="none"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="font-mono text-lg font-extrabold text-white">98%</span>
                          </div>
                        </div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Data Quality Score</span>
                      </div>

                      {/* Summary details */}
                      <div className="md:col-span-2 space-y-4">
                        <div className="bg-slate-950/40 p-4 rounded-xl border border-white/5 text-xs text-slate-300 space-y-2">
                          <p className="flex justify-between">
                            <span>Total Rows Ingested:</span>
                            <strong className="text-white font-mono">{recordsScanned - duplicatesCount} rows</strong>
                          </p>
                          <p className="flex justify-between">
                            <span>Rows Skipped (Duplicate Keys):</span>
                            <strong className="text-amber-400 font-mono">{duplicatesCount} rows</strong>
                          </p>
                          <p className="flex justify-between">
                            <span>Rows Rejected (Syntax Errors):</span>
                            <strong className="text-rose-400 font-mono">{syntaxErrorsCount} rows</strong>
                          </p>
                        </div>

                        {/* Rejected reason logs list */}
                        <div className="space-y-1.5">
                          <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Validation Warnings</span>
                          <div className="bg-rose-500/5 border border-rose-500/10 rounded-lg p-3 text-[10px] text-rose-300 space-y-1">
                            <p>• Row 48: Invalid time format inside scheduled_arrival column.</p>
                            <p>• Row 112: Null constraint failure in capacity field (Ignored / defaults applied).</p>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                )}

              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>

      {/* ────────────────── History Log Section ────────────────── */}
      <div className="glass rounded-2xl border border-white/5 bg-slate-900/40 p-6 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
          <History className="w-4 h-4 text-[#C5A871]" />
          Import History Logs
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs text-slate-300 min-w-[700px]">
            <thead>
              <tr className="border-b border-white/5 text-[9px] text-slate-500 font-bold uppercase tracking-wider">
                <th className="pb-3">Source Filename</th>
                <th className="pb-3">Dataset Schema</th>
                <th className="pb-3">Records Ingested</th>
                <th className="pb-3">Operator</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Date Executed</th>
              </tr>
            </thead>
            <tbody>
              {historyLogs.map((log) => (
                <tr key={log.id} className="border-b border-white/5 last:border-0">
                  <td className="py-3 font-mono font-extrabold text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-slate-500" />
                    {log.filename}
                  </td>
                  <td className="py-3">
                    <span className="bg-slate-950/80 border border-white/10 px-2 py-0.5 rounded text-[10px] text-slate-300">
                      {log.datasetType}
                    </span>
                  </td>
                  <td className="py-3 font-mono">{log.rowsLoaded.toLocaleString()} rows</td>
                  <td className="py-3 text-slate-400">{log.operator}</td>
                  <td className="py-3">
                    <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                      log.status === 'Completed'
                        ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                        : log.status === 'Partial Failure'
                          ? 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                          : 'text-rose-400 bg-rose-500/10 border-rose-500/20'
                    }`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono text-[10px] text-slate-500">{log.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
