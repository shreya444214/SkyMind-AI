'use client';

import React, { useState, useEffect } from 'react';
import { useTenantStore } from '@/store/tenantStore';
import {
  Cloud,
  Server,
  Database,
  Radio,
  Cpu,
  Zap,
  Activity,
  ShieldCheck,
  HardDrive,
  BarChart3,
  RefreshCw,
  Layers,
  CheckCircle2,
  Lock,
  ExternalLink,
  Bell,
  Terminal,
  FileCode,
  ArrowRight,
  Send,
  Download,
  Upload,
  Box,
  GitBranch,
  Check,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AWSCloudCenterPage() {
  const { currentTenant } = useTenantStore();

  // Metrics state
  const [activeMqttPackets, setActiveMqttPackets] = useState(14820);
  const [dynamoReadOps, setDynamoReadOps] = useState(3420);
  const [s3StorageGB, setS3StorageGB] = useState(482.6);
  const [sagemakerInferenceMs, setSagemakerInferenceMs] = useState(14.2);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [snsSending, setSnsSending] = useState(false);
  const [snsSent, setSnsSent] = useState(false);

  // CloudWatch Log Stream Simulation
  const [logStream, setLogStream] = useState<string[]>([
    `[INFO] [CloudWatch] ${new Date().toISOString()} - GET https://api.aerointel.ai/v1/flights/live - 200 OK (14ms)`,
    `[INFO] [Lambda-WeatherPoll] ${new Date().toISOString()} - METAR payload updated for ${currentTenant.hub} Hub (Clear 31C)`,
    `[INFO] [SageMaker] ${new Date().toISOString()} - Model XGBoost-v4 inferred delay probability: 12.4%`,
    `[INFO] [MongoDB-Atlas] ${new Date().toISOString()} - Cluster 'skymind-prod-0' synced 36 records`,
  ]);

  // S3 Files List
  const [s3Files] = useState([
    { name: `telemetry_${currentTenant.code.toLowerCase()}_2026.parquet`, size: '142.8 MB', type: 'Parquet Data Lake', modified: '2 mins ago' },
    { name: 'xgboost_delay_model_v4.tar.gz', size: '48.2 MB', type: 'SageMaker Model Artifact', modified: '1 hour ago' },
    { name: `passenger_manifest_${currentTenant.code.toLowerCase()}.json`, size: '12.4 MB', type: 'JSON Records', modified: '15 mins ago' },
    { name: 'metar_weather_archive.log', size: '2.1 GB', type: 'Event Log Stream', modified: 'Just now' },
    { name: 'flight_dispatch_report.pdf', size: '1.4 MB', type: 'Generated PDF', modified: '3 hours ago' },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveMqttPackets((prev) => prev + Math.floor(Math.random() * 8 + 2));
      setDynamoReadOps((prev) => prev + Math.floor(Math.random() * 12 - 5));

      // Append new CloudWatch log line
      const timestamp = new Date().toISOString();
      const newLog = `[INFO] [AWS-AppRunner] ${timestamp} - GET /api/v1/flights/weather/live?airport=${currentTenant.hub} - 200 OK (11ms)`;
      setLogStream((prev) => [newLog, ...prev.slice(0, 7)]);
    }, 4000);

    return () => clearInterval(interval);
  }, [currentTenant]);

  const handleTriggerSns = () => {
    setSnsSending(true);
    setTimeout(() => {
      setSnsSending(false);
      setSnsSent(true);
      setTimeout(() => setSnsSent(false), 3000);
    }, 1000);
  };

  const awsArchitectureComponents = [
    {
      name: 'React Frontend (AWS Amplify)',
      description: 'Global CDN distribution, auto-building from GitHub main branch with SSL & custom domain routing.',
      badge: 'Amplify Hosting',
      icon: Layers,
      color: 'text-amber-400 border-amber-400/30 bg-amber-400/10',
    },
    {
      name: 'FastAPI Backend (AWS App Runner)',
      description: 'Fully managed containerized API server running Docker image from Amazon ECR with autoscaling (https://api.aerointel.ai).',
      badge: 'App Runner / ECS',
      icon: Server,
      color: 'text-blue-400 border-blue-400/30 bg-blue-400/10',
    },
    {
      name: 'MongoDB Atlas + Amazon S3',
      description: 'MongoDB Atlas managed multi-tenant document database coupled with Amazon S3 Parquet Data Lake for weather & telemetry archives.',
      badge: 'Database & Data Lake',
      icon: Database,
      color: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/10',
    },
    {
      name: 'SageMaker & AWS Lambda Jobs',
      description: 'Amazon SageMaker XGBoost endpoints for delay prediction & AWS Lambda + EventBridge for 30-min automated weather sync.',
      badge: 'Serverless & ML',
      icon: Cpu,
      color: 'text-purple-400 border-purple-400/30 bg-purple-400/10',
    },
    {
      name: 'Amazon SNS & CloudWatch',
      description: 'Real-time SMS/Email delay alerts via SNS & CloudWatch P99 latency tracking, log streaming, and alarm thresholds.',
      badge: 'Alerts & Observability',
      icon: Bell,
      color: 'text-rose-400 border-rose-400/30 bg-rose-400/10',
    },
    {
      name: 'Docker & GitHub Actions CI/CD',
      description: 'Automated Docker image containerization pushed to Amazon ECR on every GitHub push with zero-downtime deployment.',
      badge: 'CI/CD Pipeline',
      icon: GitBranch,
      color: 'text-cyan-400 border-cyan-400/30 bg-cyan-400/10',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="glass rounded-2xl p-6 bg-gradient-to-r from-midnight via-surface-light to-midnight border border-amber-400/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-400 text-xs font-semibold uppercase tracking-wider flex items-center gap-1">
              <Cloud className="w-3.5 h-3.5" /> Enterprise AWS Cloud Managed Infrastructure
            </span>
            <span className="text-xs text-success flex items-center gap-1 font-medium">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" /> us-east-1 (N. Virginia)
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-white flex items-center gap-2">
            <span>AWS Cloud Control Center</span>
          </h1>
          <p className="text-muted text-sm mt-1">
            Production-grade cloud architecture hosting {currentTenant.flag} {currentTenant.name} ({currentTenant.code}) App Runner API (`https://api.aerointel.ai`), MongoDB Atlas, SageMaker ML, and S3 Data Lake.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleTriggerSns}
            disabled={snsSending}
            className="btn-primary flex items-center gap-2 text-xs py-2.5 px-4 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            {snsSending ? 'Broadcasting SNS...' : snsSent ? '✓ SNS Broadcasted!' : 'Trigger SNS Alert'}
          </button>

          <button
            onClick={() => {
              setIsRefreshing(true);
              setTimeout(() => setIsRefreshing(false), 800);
            }}
            className="btn-outline flex items-center gap-2 text-xs py-2.5 px-4 border-amber-400/40 text-amber-300 hover:bg-amber-400/10 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'Syncing CloudWatch...' : 'Refresh Logs'}
          </button>
        </div>
      </div>

      {/* Enterprise Architecture Blueprint Flow */}
      <div className="glass rounded-2xl p-6 border border-amber-400/30 bg-midnight/90 space-y-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center gap-2">
            <Cloud className="w-5 h-5 text-amber-400" />
            <h3 className="font-heading font-bold text-lg text-white">
              Enterprise End-to-End Cloud Blueprint
            </h3>
          </div>
          <span className="text-xs font-mono text-amber-400 font-bold">AWS App Runner + MongoDB Atlas</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          {awsArchitectureComponents.map((c, idx) => {
            const Icon = c.icon;
            return (
              <div key={c.name} className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className={`p-2 rounded-lg border ${c.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-[9px] font-mono text-slate-400">Step {idx + 1}</span>
                  </div>
                  <span className="text-[10px] font-bold text-gold uppercase block">{c.badge}</span>
                  <span className="font-bold text-white block mt-0.5 leading-tight">{c.name}</span>
                  <p className="text-[11px] text-slate-400 mt-1 leading-normal">{c.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two-Column Grid: S3 Bucket Explorer & CloudWatch Log Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* S3 Bucket Explorer */}
        <div className="glass rounded-2xl p-6 border border-white/10 bg-surface/40 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div className="flex items-center gap-2">
              <HardDrive className="w-5 h-5 text-emerald-400" />
              <div>
                <h3 className="font-heading font-bold text-base text-white">Amazon S3 Object Storage Data Lake</h3>
                <span className="text-[11px] text-muted font-mono block">s3://skymind-{currentTenant.code.toLowerCase()}-datalake-prod</span>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-full border border-emerald-400/30">
              {s3StorageGB} GB Total
            </span>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {s3Files.map((file) => (
              <div key={file.name} className="flex items-center justify-between p-2.5 rounded-xl bg-black/40 border border-white/5 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileCode className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <span className="font-mono text-white truncate block">{file.name}</span>
                    <span className="text-[10px] text-slate-400">{file.type} • {file.size}</span>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-mono flex-shrink-0 ml-2">{file.modified}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 flex items-center justify-between text-xs">
            <span className="text-slate-400 text-[11px]">KMS Server-Side Encryption Enabled (AWS/S3)</span>
            <button className="text-amber-400 font-bold flex items-center gap-1 hover:underline cursor-pointer text-xs">
              <Download className="w-3.5 h-3.5" /> Download Parquet Header
            </button>
          </div>
        </div>

        {/* CloudWatch Logs & System Metrics */}
        <div className="glass rounded-2xl p-6 border border-white/10 bg-surface/40 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div className="flex items-center gap-2">
              <Terminal className="w-5 h-5 text-amber-400" />
              <div>
                <h3 className="font-heading font-bold text-base text-white">Amazon CloudWatch Log Stream & Tracing</h3>
                <span className="text-[11px] text-muted font-mono block">LogGroup: /aws/apprunner/skymind-backend</span>
              </div>
            </div>
            <span className="text-xs font-bold text-success bg-success/10 px-2.5 py-1 rounded-full border border-success/30 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" /> Live Stream
            </span>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-white/10 font-mono text-[11px] space-y-1.5 max-h-60 overflow-y-auto text-slate-300">
            {logStream.map((log, idx) => (
              <div key={idx} className="leading-tight flex items-start gap-2">
                <span className="text-amber-400 select-none">&gt;</span>
                <span className={log.includes('ERROR') ? 'text-rose-400' : 'text-slate-300'}>{log}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3 text-center text-xs pt-1">
            <div className="p-2 rounded-xl bg-black/40 border border-white/5">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">CPU Load</span>
              <span className="font-mono font-bold text-white text-sm">18.4%</span>
            </div>
            <div className="p-2 rounded-xl bg-black/40 border border-white/5">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Memory Used</span>
              <span className="font-mono font-bold text-amber-400 text-sm">412 MB / 2 GB</span>
            </div>
            <div className="p-2 rounded-xl bg-black/40 border border-white/5">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">P99 Latency</span>
              <span className="font-mono font-bold text-emerald-400 text-sm">12ms</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
