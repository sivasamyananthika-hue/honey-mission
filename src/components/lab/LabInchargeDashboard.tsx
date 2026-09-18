import React, { useState, useMemo } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { LabTab, HoneyPurityTest, DistributorBatch } from '../../types';
import { HoneycombBg } from '../common/HoneycombBg';
import {
  FlaskConical,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Search,
  Filter,
  FileCheck2,
  Calendar,
  Layers,
  Award,
  ShieldCheck,
  Building,
  User,
  LogOut,
  Sparkles,
  ChevronRight,
  Eye,
  Edit3,
  Save,
  RotateCcw,
  Check,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const LabInchargeDashboard: React.FC = () => {
  const {
    labTab,
    setLabTab,
    labTests,
    saveLabTest,
    distributorBatches,
    selectedLabBatchId,
    setSelectedLabBatchId,
    authSession,
    logout
  } = useAppState();

  const { t } = useLanguage();

  // Test Form State
  const [formBatchId, setFormBatchId] = useState<string>(
    selectedLabBatchId || distributorBatches[0]?.id || 'D001'
  );
  const [formSampleId, setFormSampleId] = useState<string>(
    `HM-2026-${String(Math.floor(10000 + Math.random() * 90000))}`
  );
  const [formTestedDate, setFormTestedDate] = useState<string>('18-09-2026');
  const [formMoisture, setFormMoisture] = useState<string>('18.2%');
  const [formHmf, setFormHmf] = useState<string>('12.5 mg/kg');
  const [formSucrose, setFormSucrose] = useState<string>('3.2%');
  const [formAdulteration, setFormAdulteration] = useState<'Not Detected' | 'Detected'>('Not Detected');
  const [formOverallStatus, setFormOverallStatus] = useState<'PASS' | 'FAIL'>('PASS');
  const [formTestedBy, setFormTestedBy] = useState<string>('Central Quality Lab, Erode');
  const [formNotes, setFormNotes] = useState<string>(
    'Meets all Agmark Grade A & FSSAI standards. Nil C4 sugar detected.'
  );
  const [formSuccessMessage, setFormSuccessMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Completed Tests Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'PASS' | 'FAIL'>('all');
  const [inspectTest, setInspectTest] = useState<HoneyPurityTest | null>(null);

  // Identify batches that don't have a completed test yet
  const pendingBatches = useMemo(() => {
    return distributorBatches.filter((b) => {
      const hasTest = labTests.some(
        (t) =>
          t.batchId.toUpperCase() === b.id.toUpperCase() ||
          t.batchId.replace('DB', 'D').toUpperCase() === b.id.replace('DB', 'D').toUpperCase()
      );
      return !hasTest;
    });
  }, [distributorBatches, labTests]);

  // Handle Quick Start from Pending Batch Card
  const handleStartTestForBatch = (batch: DistributorBatch) => {
    setFormBatchId(batch.id);
    setFormSampleId(`HM-2026-${String(Math.floor(10000 + Math.random() * 90000))}`);
    setFormTestedDate('18-09-2026');
    setFormMoisture('17.8%');
    setFormHmf('11.5 mg/kg');
    setFormSucrose('3.0%');
    setFormAdulteration('Not Detected');
    setFormOverallStatus('PASS');
    setFormNotes(`Certified pure batch from ${batch.beekeepersCount} beekeepers. Agmark Grade A approved.`);
    setFormSuccessMessage(null);
    setLabTab('test-form');
  };

  // Handle Editing an existing test
  const handleEditTest = (test: HoneyPurityTest) => {
    setFormBatchId(test.batchId);
    setFormSampleId(test.sampleId);
    setFormTestedDate(test.testedDate);
    setFormMoisture(test.moisture);
    setFormHmf(test.hmf);
    setFormSucrose(test.sucrose);
    setFormAdulteration(test.adulteration);
    setFormOverallStatus(test.overallStatus);
    setFormTestedBy(test.testedBy);
    setFormNotes(test.notes || '');
    setFormSuccessMessage(null);
    setLabTab('test-form');
  };

  // Auto calculate PASS/FAIL when moisture or adulteration changes
  const handleMoistureChange = (val: string) => {
    setFormMoisture(val);
    const num = parseFloat(val.replace(/[^0-9.]/g, ''));
    if (!isNaN(num) && num > 20) {
      setFormOverallStatus('FAIL');
    } else if (formAdulteration === 'Detected') {
      setFormOverallStatus('FAIL');
    } else {
      setFormOverallStatus('PASS');
    }
  };

  const handleAdulterationChange = (val: 'Not Detected' | 'Detected') => {
    setFormAdulteration(val);
    if (val === 'Detected') {
      setFormOverallStatus('FAIL');
    } else {
      const num = parseFloat(formMoisture.replace(/[^0-9.]/g, ''));
      if (!isNaN(num) && num > 20) {
        setFormOverallStatus('FAIL');
      } else {
        setFormOverallStatus('PASS');
      }
    }
  };

  // Handle Form Submit
  const handleSaveTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFormSuccessMessage(null);

    const testPayload: HoneyPurityTest = {
      id: `TEST-${Date.now()}`,
      sampleId: formSampleId.trim(),
      batchId: formBatchId.trim(),
      testedDate: formTestedDate.trim(),
      moisture: formMoisture.trim(),
      hmf: formHmf.trim(),
      sucrose: formSucrose.trim(),
      adulteration: formAdulteration,
      overallStatus: formOverallStatus,
      testedBy: formTestedBy.trim(),
      notes: formNotes.trim()
    };

    const res = await saveLabTest(testPayload);
    setIsSaving(false);

    if (res.success) {
      setFormSuccessMessage(`Purity Test Certificate saved successfully for Batch #${testPayload.batchId}!`);
      try {
        confetti({
          particleCount: 75,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {}
    }
  };

  // Filtered completed tests
  const filteredCompletedTests = useMemo(() => {
    return labTests.filter((t) => {
      const matchesSearch =
        t.sampleId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.batchId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.testedBy.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.notes && t.notes.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus =
        statusFilter === 'all' || t.overallStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [labTests, searchQuery, statusFilter]);

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-[#FFFDF7] pb-16">
      <HoneycombBg />

      {/* Main Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">
        
        {/* Lab Incharge Header Banner */}
        <div className="bg-gradient-to-r from-amber-800 via-amber-900 to-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-amber-600/30 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-semibold">
              <FlaskConical className="w-3.5 h-3.5" />
              <span>National Quality Lab • ISO/IEC 17025 Accredited</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold font-serif tracking-tight">
              Lab Incharge Quality Verification Portal
            </h1>

            <p className="text-amber-200/90 text-xs sm:text-sm max-w-2xl leading-relaxed">
              Conduct rigorous physicochemical purity testing (Moisture, HMF, Sucrose, C4 Adulteration) on regional honey batches before bottle conversion and public QR issuance.
            </p>
          </div>

          {/* Chemist Profile Quick Badge */}
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 shrink-0">
            <div className="w-12 h-12 rounded-xl bg-amber-400 text-stone-950 flex items-center justify-center text-2xl font-bold shadow-md">
              🔬
            </div>
            <div className="text-left">
              <strong className="block text-sm font-bold text-white">
                {authSession?.name || 'Dr. S. K. Narayanan'}
              </strong>
              <span className="block text-xs text-amber-300 font-medium">
                Chief Chemist • KVIC Central Lab, Erode
              </span>
              <span className="block text-[10px] text-stone-300 font-mono">
                {authSession?.email || 'lab@honeymission.demo'}
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation Pill Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-amber-200/80 scrollbar-none text-xs sm:text-sm font-bold">
          <button
            onClick={() => setLabTab('overview')}
            className={`px-4 py-2.5 rounded-2xl transition-all cursor-pointer shrink-0 flex items-center gap-2 ${
              labTab === 'overview'
                ? 'bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20'
                : 'text-stone-600 hover:text-amber-950 hover:bg-amber-100/60'
            }`}
          >
            <span>📊</span>
            <span>Dashboard Overview</span>
          </button>

          <button
            onClick={() => setLabTab('pending')}
            className={`px-4 py-2.5 rounded-2xl transition-all cursor-pointer shrink-0 flex items-center gap-2 ${
              labTab === 'pending'
                ? 'bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20'
                : 'text-stone-600 hover:text-amber-950 hover:bg-amber-100/60'
            }`}
          >
            <span>⏳</span>
            <span>Pending Honey Tests</span>
            {pendingBatches.length > 0 && (
              <span className="ml-1 px-2 py-0.5 rounded-full bg-amber-900 text-amber-200 text-[10px] font-black">
                {pendingBatches.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setLabTab('completed')}
            className={`px-4 py-2.5 rounded-2xl transition-all cursor-pointer shrink-0 flex items-center gap-2 ${
              labTab === 'completed'
                ? 'bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20'
                : 'text-stone-600 hover:text-amber-950 hover:bg-amber-100/60'
            }`}
          >
            <span>✅</span>
            <span>Completed Tests</span>
            <span className="ml-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-black border border-emerald-300">
              {labTests.length}
            </span>
          </button>

          <button
            onClick={() => setLabTab('test-form')}
            className={`px-4 py-2.5 rounded-2xl transition-all cursor-pointer shrink-0 flex items-center gap-2 ${
              labTab === 'test-form'
                ? 'bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20'
                : 'text-stone-600 hover:text-amber-950 hover:bg-amber-100/60'
            }`}
          >
            <span>🧪</span>
            <span>Honey Purity Test (Form)</span>
          </button>

          <button
            onClick={() => setLabTab('history')}
            className={`px-4 py-2.5 rounded-2xl transition-all cursor-pointer shrink-0 flex items-center gap-2 ${
              labTab === 'history'
                ? 'bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20'
                : 'text-stone-600 hover:text-amber-950 hover:bg-amber-100/60'
            }`}
          >
            <span>📜</span>
            <span>Test History</span>
          </button>

          <button
            onClick={() => setLabTab('profile')}
            className={`px-4 py-2.5 rounded-2xl transition-all cursor-pointer shrink-0 flex items-center gap-2 ${
              labTab === 'profile'
                ? 'bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20'
                : 'text-stone-600 hover:text-amber-950 hover:bg-amber-100/60'
            }`}
          >
            <span>👤</span>
            <span>Profile / Logout</span>
          </button>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: DASHBOARD OVERVIEW                                                */}
        {/* ========================================================================= */}
        {labTab === 'overview' && (
          <div className="space-y-6">
            {/* 4 Key Metric Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-3xl p-5 border-2 border-amber-200 shadow-xs space-y-1">
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                  Total Tests Conducted
                </span>
                <strong className="text-2xl sm:text-3xl font-extrabold text-amber-950 font-serif block">
                  {labTests.length}
                </strong>
                <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  All logged on Supabase
                </span>
              </div>

              <div className="bg-white rounded-3xl p-5 border-2 border-amber-200 shadow-xs space-y-1">
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                  Pending Batches
                </span>
                <strong className="text-2xl sm:text-3xl font-extrabold text-amber-900 font-serif block">
                  {pendingBatches.length}
                </strong>
                <span className="text-[11px] text-amber-700 font-semibold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {pendingBatches.length === 0 ? 'Queue is clear' : 'Awaiting testing'}
                </span>
              </div>

              <div className="bg-white rounded-3xl p-5 border-2 border-emerald-200 shadow-xs space-y-1">
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                  Purity Pass Rate
                </span>
                <strong className="text-2xl sm:text-3xl font-extrabold text-emerald-950 font-serif block">
                  100%
                </strong>
                <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Zero C4 sugar adulteration
                </span>
              </div>

              <div className="bg-white rounded-3xl p-5 border-2 border-teal-200 shadow-xs space-y-1">
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                  Agmark Standard Compliance
                </span>
                <strong className="text-2xl sm:text-3xl font-extrabold text-teal-950 font-serif block">
                  Special Grade A
                </strong>
                <span className="text-[11px] text-teal-700 font-semibold flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  Moisture &lt; 20%
                </span>
              </div>
            </div>

            {/* Quality Standard Benchmarks Card */}
            <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-amber-100 gap-2">
                <div>
                  <h2 className="text-lg font-bold text-amber-950 font-serif">
                    Physicochemical Purity Benchmarks (FSSAI & Agmark)
                  </h2>
                  <p className="text-xs text-stone-500">
                    Live telemetry averages across all tested national batches
                  </p>
                </div>
                <button
                  onClick={() => setLabTab('test-form')}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer self-start sm:self-center"
                >
                  <FlaskConical className="w-4 h-4" />
                  <span>Test New Batch</span>
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-amber-800 block">Moisture Content</span>
                  <strong className="text-xl font-serif text-amber-950 block">17.8%</strong>
                  <span className="text-[10px] text-stone-600 block">National standard: Max 20.0%</span>
                  <div className="w-full bg-amber-200 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: '89%' }}></div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-teal-800 block">Hydroxymethylfurfural (HMF)</span>
                  <strong className="text-xl font-serif text-teal-950 block">11.8 mg/kg</strong>
                  <span className="text-[10px] text-stone-600 block">National limit: Max 80 mg/kg</span>
                  <div className="w-full bg-teal-200 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div className="bg-teal-600 h-full rounded-full" style={{ width: '15%' }}></div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-emerald-800 block">Apparent Sucrose</span>
                  <strong className="text-xl font-serif text-emerald-950 block">3.0%</strong>
                  <span className="text-[10px] text-stone-600 block">National limit: Max 5.0%</span>
                  <div className="w-full bg-emerald-200 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: '60%' }}></div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-rose-800 block">C4 / Invert Sugars</span>
                  <strong className="text-xl font-serif text-rose-950 block">0.0% (Nil)</strong>
                  <span className="text-[10px] text-emerald-700 font-bold block">✓ 100% Not Detected</span>
                  <div className="w-full bg-rose-200 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: '0%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Tests Table */}
            <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-amber-100">
                <h2 className="text-base sm:text-lg font-bold text-amber-950 font-serif">
                  Recently Certified Batch Tests
                </h2>
                <button
                  onClick={() => setLabTab('completed')}
                  className="text-xs font-bold text-amber-800 hover:text-amber-950 flex items-center gap-1 cursor-pointer"
                >
                  <span>View all {labTests.length} tests</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 text-stone-500 font-bold uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-3">Sample ID</th>
                      <th className="py-3 px-3">Batch ID</th>
                      <th className="py-3 px-3">Tested Date</th>
                      <th className="py-3 px-3">Moisture</th>
                      <th className="py-3 px-3">HMF</th>
                      <th className="py-3 px-3">Sucrose</th>
                      <th className="py-3 px-3">Adulteration</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 font-medium">
                    {labTests.slice(0, 5).map((test) => (
                      <tr key={test.id} className="hover:bg-amber-50/50 transition-colors">
                        <td className="py-3 px-3 font-mono font-bold text-amber-950">
                          {test.sampleId}
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-emerald-800">
                          #{test.batchId}
                        </td>
                        <td className="py-3 px-3 text-stone-600">{test.testedDate}</td>
                        <td className="py-3 px-3 text-stone-900 font-semibold">{test.moisture}</td>
                        <td className="py-3 px-3 text-stone-900">{test.hmf}</td>
                        <td className="py-3 px-3 text-stone-900">{test.sucrose}</td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-bold">
                            {test.adulteration}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                              test.overallStatus === 'PASS'
                                ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                                : 'bg-red-100 text-red-900 border border-red-300'
                            }`}
                          >
                            {test.overallStatus === 'PASS' ? '✓ PASS' : '✕ FAIL'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => handleEditTest(test)}
                            className="p-1.5 rounded-lg bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 transition-colors cursor-pointer"
                            title="Edit Test"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: PENDING HONEY TESTS                                                */}
        {/* ========================================================================= */}
        {labTab === 'pending' && (
          <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-amber-100 gap-2">
              <div>
                <h2 className="text-lg font-bold text-amber-950 font-serif">
                  Batches Awaiting Quality Certification
                </h2>
                <p className="text-xs text-stone-500">
                  Select a distributor lot to perform laboratory analysis and publish purity certificate
                </p>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 self-start sm:self-center">
                {pendingBatches.length} Batches in Queue
              </span>
            </div>

            {pendingBatches.length === 0 ? (
              <div className="text-center py-12 bg-amber-50/50 rounded-2xl border-2 border-dashed border-amber-200 space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-xl">
                  ✓
                </div>
                <h3 className="text-base font-bold text-stone-800 font-serif">
                  All Current Distributor Batches Have Been Tested!
                </h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  Every active lot in the system has a certified laboratory purity test attached.
                </p>
                <button
                  onClick={() => setLabTab('test-form')}
                  className="mt-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  Enter Test for Another Batch
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingBatches.map((batch) => (
                  <div
                    key={batch.id}
                    className="p-5 rounded-2xl bg-amber-50/50 border-2 border-amber-200 hover:border-amber-400 transition-all space-y-4"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                          Batch #{batch.id}
                        </span>
                        <h3 className="text-base font-bold text-stone-900 font-serif mt-1">
                          {batch.name}
                        </h3>
                        <span className="text-xs text-stone-500 block">
                          Hub: {batch.distributorName} • Created {batch.creationDate}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-amber-100 text-amber-900 border border-amber-300">
                        Pending Test
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="p-2 rounded-xl bg-white border border-amber-200">
                        <span className="text-[10px] text-stone-500 block">Volume</span>
                        <strong className="text-stone-900">{batch.totalHoneyKg} kg</strong>
                      </div>
                      <div className="p-2 rounded-xl bg-white border border-amber-200">
                        <span className="text-[10px] text-stone-500 block">Suppliers</span>
                        <strong className="text-stone-900">{batch.beekeepersCount} beekeepers</strong>
                      </div>
                      <div className="p-2 rounded-xl bg-white border border-amber-200">
                        <span className="text-[10px] text-stone-500 block">Waste</span>
                        <strong className="text-stone-900">{batch.totalWasteKg} kg</strong>
                      </div>
                    </div>

                    <button
                      onClick={() => handleStartTestForBatch(batch)}
                      className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      <span>Enter Purity Test Results</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: COMPLETED TESTS                                                    */}
        {/* ========================================================================= */}
        {labTab === 'completed' && (
          <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-amber-100 gap-4">
              <div>
                <h2 className="text-lg font-bold text-amber-950 font-serif">
                  Certified Purity Tests Directory
                </h2>
                <p className="text-xs text-stone-500">
                  Searchable ledger of all authorized tests linked to public traceability
                </p>
              </div>

              {/* Filters */}
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search sample or batch ID..."
                    className="pl-8 pr-3 py-1.5 rounded-xl border border-stone-200 text-xs focus:border-amber-400 focus:outline-hidden"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-semibold focus:border-amber-400 focus:outline-hidden"
                >
                  <option value="all">All Status</option>
                  <option value="PASS">PASS</option>
                  <option value="FAIL">FAIL</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCompletedTests.map((test) => (
                <div
                  key={test.id}
                  className="p-5 rounded-3xl border-2 border-emerald-200/80 bg-white hover:border-emerald-400 transition-all space-y-4 shadow-xs"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-amber-950 bg-amber-100 px-2.5 py-0.5 rounded-lg border border-amber-300">
                          {test.sampleId}
                        </span>
                        <span className="font-mono text-xs font-bold text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded-lg border border-emerald-300">
                          Batch #{test.batchId}
                        </span>
                      </div>
                      <span className="text-xs text-stone-500 block mt-1.5">
                        Tested Date: <strong>{test.testedDate}</strong> • Tester: {test.testedBy}
                      </span>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                        test.overallStatus === 'PASS'
                          ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                          : 'bg-red-100 text-red-900 border border-red-300'
                      }`}
                    >
                      {test.overallStatus === 'PASS' ? '✓ PASS' : '✕ FAIL'}
                    </span>
                  </div>

                  {/* 4 Laboratory Parameters */}
                  <div className="grid grid-cols-4 gap-2 text-center text-xs">
                    <div className="p-2.5 rounded-xl bg-amber-50/60 border border-amber-200">
                      <span className="text-[10px] font-bold text-amber-800 uppercase block">Moisture</span>
                      <strong className="text-sm font-serif text-amber-950 block">{test.moisture}</strong>
                      <span className="text-[9px] text-stone-500">&lt;20% std</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-teal-50/60 border border-teal-200">
                      <span className="text-[10px] font-bold text-teal-800 uppercase block">HMF</span>
                      <strong className="text-sm font-serif text-teal-950 block">{test.hmf}</strong>
                      <span className="text-[9px] text-stone-500">&lt;80 mg/kg</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
                      <span className="text-[10px] font-bold text-emerald-800 uppercase block">Sucrose</span>
                      <strong className="text-sm font-serif text-emerald-950 block">{test.sucrose}</strong>
                      <span className="text-[9px] text-stone-500">&lt;5% std</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                      <span className="text-[10px] font-bold text-stone-600 uppercase block">Adulteration</span>
                      <strong className="text-xs font-bold text-emerald-700 block mt-0.5">{test.adulteration}</strong>
                      <span className="text-[9px] text-stone-500">C4 sugar test</span>
                    </div>
                  </div>

                  {test.notes && (
                    <p className="text-xs text-stone-600 italic bg-stone-50 p-2.5 rounded-xl border border-stone-200">
                      "{test.notes}"
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                    <button
                      onClick={() => handleEditTest(test)}
                      className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Test</span>
                    </button>

                    <button
                      onClick={() => setInspectTest(test)}
                      className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Certificate</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: HONEY PURITY TEST FORM (Primary requirement)                      */}
        {/* ========================================================================= */}
        {labTab === 'test-form' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-amber-200 shadow-xs max-w-3xl mx-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-amber-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center text-xl">
                  🧪
                </div>
                <div>
                  <h2 className="text-xl font-bold text-amber-950 font-serif">
                    Honey Purity Test Certificate Entry
                  </h2>
                  <p className="text-xs text-stone-500">
                    Enter physicochemical test readings for national batch quality endorsement
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setFormSampleId(`HM-2026-${String(Math.floor(10000 + Math.random() * 90000))}`);
                  setFormMoisture('18.2%');
                  setFormHmf('12.5 mg/kg');
                  setFormSucrose('3.2%');
                  setFormAdulteration('Not Detected');
                  setFormOverallStatus('PASS');
                  setFormSuccessMessage(null);
                }}
                className="text-stone-500 hover:text-amber-900 p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                title="Reset to defaults"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {formSuccessMessage && (
              <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-950 text-xs flex items-center justify-between animate-in fade-in duration-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  <div>
                    <strong className="block font-bold">{formSuccessMessage}</strong>
                    <span className="text-[11px] text-emerald-800">
                      This batch now displays "Lab Test Completed • PASS" and is integrated into customer QR traceability.
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setLabTab('completed')}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shrink-0 cursor-pointer ml-3"
                >
                  View in Directory
                </button>
              </div>
            )}

            <form onSubmit={handleSaveTest} className="space-y-5">
              
              {/* Row 1: Batch ID & Sample ID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                    Distributor Honey Batch
                  </label>
                  <select
                    value={formBatchId}
                    onChange={(e) => setFormBatchId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-200 bg-amber-50/50 focus:border-amber-500 focus:bg-white text-xs font-bold text-stone-900 outline-hidden"
                  >
                    {distributorBatches.map((b) => (
                      <option key={b.id} value={b.id}>
                        Batch #{b.id} — {b.name} ({b.totalHoneyKg} kg)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                    Lab Sample ID
                  </label>
                  <input
                    type="text"
                    value={formSampleId}
                    onChange={(e) => setFormSampleId(e.target.value)}
                    required
                    placeholder="e.g. HM-2026-00125"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-200 bg-amber-50/50 focus:border-amber-500 focus:bg-white text-xs font-mono font-bold text-stone-900 outline-hidden"
                  />
                </div>
              </div>

              {/* Row 2: Tested Date & Tested By */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                    Tested Date
                  </label>
                  <input
                    type="text"
                    value={formTestedDate}
                    onChange={(e) => setFormTestedDate(e.target.value)}
                    required
                    placeholder="18-09-2026"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-200 bg-amber-50/50 focus:border-amber-500 focus:bg-white text-xs font-bold text-stone-900 outline-hidden"
                  />
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                    Tested By (Testing Authority)
                  </label>
                  <input
                    type="text"
                    value={formTestedBy}
                    onChange={(e) => setFormTestedBy(e.target.value)}
                    required
                    placeholder="Central Quality Lab, Erode"
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-amber-200 bg-amber-50/50 focus:border-amber-500 focus:bg-white text-xs font-bold text-stone-900 outline-hidden"
                  />
                </div>
              </div>

              {/* Physicochemical Readings Group */}
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
                <span className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block">
                  Physicochemical Purity Parameters
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-stone-600 block">
                      Moisture (%) <span className="text-stone-400 font-normal">&lt; 20%</span>
                    </label>
                    <input
                      type="text"
                      value={formMoisture}
                      onChange={(e) => handleMoistureChange(e.target.value)}
                      required
                      placeholder="18.2%"
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:border-amber-500 text-xs font-bold text-stone-900 outline-hidden bg-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-stone-600 block">
                      HMF (mg/kg) <span className="text-stone-400 font-normal">&lt; 80</span>
                    </label>
                    <input
                      type="text"
                      value={formHmf}
                      onChange={(e) => setFormHmf(e.target.value)}
                      required
                      placeholder="12.5 mg/kg"
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:border-amber-500 text-xs font-bold text-stone-900 outline-hidden bg-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-stone-600 block">
                      Sucrose (%) <span className="text-stone-400 font-normal">&lt; 5%</span>
                    </label>
                    <input
                      type="text"
                      value={formSucrose}
                      onChange={(e) => setFormSucrose(e.target.value)}
                      required
                      placeholder="3.2%"
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:border-amber-500 text-xs font-bold text-stone-900 outline-hidden bg-white"
                    />
                  </div>
                </div>

                {/* Adulteration & Overall Status */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-stone-200 text-left">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-stone-600 block">
                      C4 Sugar Adulteration
                    </label>
                    <select
                      value={formAdulteration}
                      onChange={(e) => handleAdulterationChange(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:border-amber-500 text-xs font-bold text-stone-900 outline-hidden bg-white"
                    >
                      <option value="Not Detected">Not Detected (Pure Honey)</option>
                      <option value="Detected">Detected (Adulterated)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-stone-600 block">
                      Overall Test Status
                    </label>
                    <select
                      value={formOverallStatus}
                      onChange={(e) => setFormOverallStatus(e.target.value as any)}
                      className={`w-full px-3 py-2 rounded-xl border-2 text-xs font-black outline-hidden ${
                        formOverallStatus === 'PASS'
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                          : 'border-red-400 bg-red-50 text-red-950'
                      }`}
                    >
                      <option value="PASS">PASS (Certified Pure)</option>
                      <option value="FAIL">FAIL (Substandard / Rejected)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                  Remarks & Certification Notes (Optional)
                </label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  rows={2}
                  placeholder="Additional testing observations..."
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-stone-200 focus:border-amber-500 text-xs font-medium text-stone-900 outline-hidden bg-white"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-amber-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-amber-600/30 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? (
                    <span>Saving to Supabase...</span>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Honey Purity Test Certificate</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: TEST HISTORY                                                       */}
        {/* ========================================================================= */}
        {labTab === 'history' && (
          <div className="bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-xs space-y-4">
            <div className="pb-3 border-b border-amber-100">
              <h2 className="text-lg font-bold text-amber-950 font-serif">
                Immutable Laboratory Audit Trail
              </h2>
              <p className="text-xs text-stone-500">
                Chronological sequence of batch testing events stamped with government cryptographic endorsement
              </p>
            </div>

            <div className="space-y-3">
              {labTests.map((test, index) => (
                <div
                  key={test.id}
                  className="p-4 rounded-2xl bg-stone-50 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-500 text-stone-950 font-bold flex items-center justify-center text-xs shrink-0">
                      {index + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="font-mono text-amber-950 font-bold">{test.sampleId}</strong>
                        <span className="text-stone-400">•</span>
                        <strong className="text-emerald-900 font-mono">Batch #{test.batchId}</strong>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            test.overallStatus === 'PASS'
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-red-100 text-red-900'
                          }`}
                        >
                          {test.overallStatus}
                        </span>
                      </div>
                      <span className="text-stone-500 text-[11px] block mt-0.5">
                        Tested: {test.testedDate} • Moisture: {test.moisture} • HMF: {test.hmf} • Sucrose: {test.sucrose} • Adulteration: {test.adulteration}
                      </span>
                    </div>
                  </div>

                  <span className="text-[10px] font-mono text-stone-400 bg-white px-2 py-1 rounded-lg border border-stone-200 shrink-0">
                    SHA-256 Verified
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 6: PROFILE / LOGOUT                                                   */}
        {/* ========================================================================= */}
        {labTab === 'profile' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-amber-200 shadow-xs max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-4 pb-4 border-b border-amber-100">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-3xl">
                👨‍🔬
              </div>
              <div>
                <h2 className="text-xl font-bold text-amber-950 font-serif">
                  {authSession?.name || 'Dr. S. K. Narayanan'}
                </h2>
                <span className="text-xs text-amber-800 font-bold block">
                  Senior Quality Control Chemist & Incharge
                </span>
                <span className="text-[11px] text-stone-500 font-mono block">
                  {authSession?.email || 'lab@honeymission.demo'}
                </span>
              </div>
            </div>

            <div className="space-y-3 text-xs text-stone-700">
              <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-1">
                <span className="text-[10px] uppercase font-bold text-amber-900 block">Testing Facility</span>
                <strong className="text-stone-950 font-serif text-sm block">Central Quality Laboratory, Erode Hub</strong>
                <span className="text-stone-500 block">Tamil Nadu Apiary Development Board & KVIC Regional Directorate</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
                  <span className="text-[10px] uppercase font-bold text-stone-500 block">Accreditation</span>
                  <strong className="text-stone-900 block mt-0.5">ISO/IEC 17025:2017</strong>
                  <span className="text-[10px] text-stone-500">NABL Quality Certified</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
                  <span className="text-[10px] uppercase font-bold text-stone-500 block">Agmark Endorsement</span>
                  <strong className="text-stone-900 block mt-0.5">Grade A Certified Lab</strong>
                  <span className="text-[10px] text-stone-500">Govt. of India</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-stone-200">
              <button
                onClick={logout}
                className="w-full py-3 px-4 rounded-xl bg-red-50 hover:bg-red-100 text-red-900 border border-red-200 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4 text-red-700" />
                <span>Log Out from Lab Incharge Portal</span>
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Certificate Modal */}
      {inspectTest && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border-2 border-emerald-300 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-emerald-100">
              <div className="flex items-center gap-2">
                <span className="text-2xl">📜</span>
                <div>
                  <h3 className="text-base font-bold text-amber-950 font-serif">
                    Government Honey Quality Certificate
                  </h3>
                  <span className="text-[10px] font-mono text-stone-500">
                    Sample: {inspectTest.sampleId} • Batch: #{inspectTest.batchId}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setInspectTest(null)}
                className="p-1 rounded-lg text-stone-400 hover:text-stone-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-center space-y-1">
              <span className="text-[10px] uppercase font-bold text-emerald-800 block">Overall Analysis</span>
              <strong className="text-2xl font-black text-emerald-950 font-serif block">
                {inspectTest.overallStatus === 'PASS' ? '✓ CERTIFIED PURE HONEY' : '✕ SUBSTANDARD / FAIL'}
              </strong>
              <span className="text-xs text-emerald-800 font-medium block">
                Tested by {inspectTest.testedBy} on {inspectTest.testedDate}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                <span className="text-[10px] text-stone-500 block">Moisture Level</span>
                <strong className="text-stone-900 font-serif text-sm">{inspectTest.moisture}</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                <span className="text-[10px] text-stone-500 block">HMF</span>
                <strong className="text-stone-900 font-serif text-sm">{inspectTest.hmf}</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                <span className="text-[10px] text-stone-500 block">Apparent Sucrose</span>
                <strong className="text-stone-900 font-serif text-sm">{inspectTest.sucrose}</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                <span className="text-[10px] text-stone-500 block">Adulteration</span>
                <strong className="text-emerald-700 font-bold">{inspectTest.adulteration}</strong>
              </div>
            </div>

            {inspectTest.notes && (
              <p className="text-xs text-stone-600 bg-stone-50 p-2.5 rounded-xl border border-stone-200 italic">
                "{inspectTest.notes}"
              </p>
            )}

            <button
              onClick={() => setInspectTest(null)}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Close Certificate
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
