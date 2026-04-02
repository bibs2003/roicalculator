import React, { useState } from 'react';

const AutomationROICalculator = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    monthlyRevenue: 50000,
    weeklyHours: 20,
    responseTime: '15-60m',
    teamSize: '1',
    name: '',
    email: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Replace with your n8n webhook URL
  const WEBHOOK_URL = 'https://your-n8n-webhook-url.com/webhook/roi-calculator';

  const revenueRanges = [
    { value: 5000, label: '$5k' },
    { value: 10000, label: '$10k' },
    { value: 25000, label: '$25k' },
    { value: 50000, label: '$50k' },
    { value: 100000, label: '$100k' },
    { value: 250000, label: '$250k' },
    { value: 500000, label: '$500k+' },
  ];

  const responseTimeOptions = [
    { value: '<15m', label: '< 15 minutes', penalty: 0 },
    { value: '15-60m', label: '15 - 60 minutes', penalty: 0.20 },
    { value: '1h-4h', label: '1 - 4 hours', penalty: 0.40 },
    { value: '24h+', label: '24+ hours', penalty: 0.40 },
  ];

  const teamSizeOptions = [
    { value: '1', label: 'Just me' },
    { value: '2-5', label: '2 - 5 people' },
    { value: '6+', label: '6+ people' },
  ];

  // Calculate the ROI metrics
  const calculateMetrics = () => {
    const HOURLY_RATE = 50;
    const WEEKS_PER_YEAR = 52;
    const RECOVERY_RATE = 0.70;

    // Annual Time Cost
    const annualLaborLeak = formData.weeklyHours * WEEKS_PER_YEAR * HOURLY_RATE;

    // Revenue Leakage
    const selectedResponseTime = responseTimeOptions.find(
      (opt) => opt.value === formData.responseTime
    );
    const penaltyRate = selectedResponseTime?.penalty || 0;
    const monthlyRevenueLeak = formData.monthlyRevenue * penaltyRate;
    const annualRevenueLeak = monthlyRevenueLeak * 12;

    // Potential Efficiency Gain (70% recovery of labor leak)
    const efficiencyGain = annualLaborLeak * RECOVERY_RATE;

    return {
      annualLaborLeak,
      annualRevenueLeak,
      efficiencyGain,
      totalAnnualLoss: annualLaborLeak + annualRevenueLeak,
    };
  };

  const metrics = calculateMetrics();

  const handleSliderChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: Number(value) }));
  };

  const handleSelectChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.email) return;

    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        metrics,
        timestamp: new Date().toISOString(),
        source: 'roi-calculator',
      };

      await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      setIsSubmitted(true);
    } catch (error) {
      console.error('Submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const getProgressPercentage = () => {
    return ((currentStep + 1) / 6) * 100;
  };

  // Step 0: Revenue
  const renderRevenueStep = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-white mb-2">
          What's your monthly revenue?
        </h2>
        <p className="text-slate-400">
          This helps us calculate your potential ROI accurately
        </p>
      </div>

      <div className="space-y-6">
        <input
          type="range"
          min="0"
          max={revenueRanges.length - 1}
          value={revenueRanges.findIndex(
            (r) => r.value === formData.monthlyRevenue
          )}
          onChange={(e) =>
            handleSliderChange(
              'monthlyRevenue',
              revenueRanges[e.target.value].value
            )
          }
          className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
        />

        <div className="text-center">
          <span className="text-4xl font-bold text-emerald-400">
            {formData.monthlyRevenue >= 500000
              ? '$500k+'
              : formatCurrency(formData.monthlyRevenue)}
          </span>
          <span className="text-slate-400 block mt-1">per month</span>
        </div>

        <div className="flex justify-between text-xs text-slate-500">
          {revenueRanges.map((range, idx) => (
            <span
              key={range.value}
              className={`${
                formData.monthlyRevenue === range.value
                  ? 'text-emerald-400 font-medium'
                  : ''
              }`}
            >
              {range.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );

  // Step 1: Weekly Hours
  const renderHoursStep = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-white mb-2">
          How many hours per week does your team spend on manual admin tasks?
        </h2>
        <p className="text-slate-400">
          Include lead follow-ups, data entry, scheduling, and repetitive work
        </p>
      </div>

      <div className="space-y-6">
        <input
          type="range"
          min="5"
          max="40"
          step="5"
          value={formData.weeklyHours}
          onChange={(e) => handleSliderChange('weeklyHours', e.target.value)}
          className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
        />

        <div className="text-center">
          <span className="text-4xl font-bold text-emerald-400">
            {formData.weeklyHours}
          </span>
          <span className="text-slate-400 block mt-1">hours per week</span>
        </div>

        <div className="flex justify-between text-xs text-slate-500">
          <span>5h</span>
          <span>10h</span>
          <span>20h</span>
          <span>30h</span>
          <span>40h+</span>
        </div>
      </div>
    </div>
  );

  // Step 2: Response Time
  const renderResponseTimeStep = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-white mb-2">
          How quickly does your team respond to new leads?
        </h2>
        <p className="text-slate-400">
          Speed matters - 78% of buyers purchase from the first responder
        </p>
      </div>

      <div className="space-y-3">
        {responseTimeOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => handleSelectChange('responseTime', option.value)}
            className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 ${
              formData.responseTime === option.value
                ? 'border-emerald-500 bg-emerald-500/10'
                : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`font-medium ${
                  formData.responseTime === option.value
                    ? 'text-emerald-400'
                    : 'text-white'
                }`}
              >
                {option.label}
              </span>
              {formData.responseTime === option.value && (
                <svg
                  className="w-5 h-5 text-emerald-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
            {option.penalty > 0 && (
              <p className="text-xs text-slate-500 mt-1">
                You may be losing up to {option.penalty * 100}% of leads
              </p>
            )}
          </button>
        ))}
      </div>
    </div>
  );

  // Step 3: Team Size
  const renderTeamSizeStep = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-white mb-2">
          How large is your team?
        </h2>
        <p className="text-slate-400">
          This helps us understand your operational scale
        </p>
      </div>

      <div className="space-y-3">
        {teamSizeOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => handleSelectChange('teamSize', option.value)}
            className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 ${
              formData.teamSize === option.value
                ? 'border-emerald-500 bg-emerald-500/10'
                : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`font-medium ${
                  formData.teamSize === option.value
                    ? 'text-emerald-400'
                    : 'text-white'
                }`}
              >
                {option.label}
              </span>
              {formData.teamSize === option.value && (
                <svg
                  className="w-5 h-5 text-emerald-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  // Step 4: Lead Capture
  const renderLeadCaptureStep = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-white mb-2">
          Get Your Personalized Results
        </h2>
        <p className="text-slate-400">
          Enter your details to unlock your full ROI analysis
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Full Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, name: e.target.value }))
            }
            placeholder="John Smith"
            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Work Email
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, email: e.target.value }))
            }
            placeholder="john@company.com"
            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
          />
        </div>
      </div>

      <div className="bg-slate-800/50 rounded-xl p-4 space-y-2">
        <p className="text-sm text-slate-400">You'll receive:</p>
        <ul className="space-y-1">
          {[
            'Complete ROI breakdown with your numbers',
            '30-Day Automation Roadmap',
            'Custom tool recommendations',
          ].map((item, idx) => (
            <li key={idx} className="flex items-center text-sm text-slate-300">
              <svg
                className="w-4 h-4 text-emerald-400 mr-2"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  // Results Dashboard
  const renderResultsDashboard = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500/20 rounded-full mb-4">
          <svg
            className="w-8 h-8 text-emerald-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h2 className="text-2xl font-semibold text-white mb-2">
          Your Automation ROI Analysis
        </h2>
        <p className="text-slate-400">
          Based on your inputs, here's what automation could recover
        </p>
      </div>

      {/* Card 1: Annual Labor Leak */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-slate-400 text-sm">Annual Labor Leak</span>
          <svg
            className="w-5 h-5 text-slate-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <p className="text-3xl font-bold text-white">
          {formatCurrency(metrics.annualLaborLeak)}
        </p>
        <p className="text-sm text-slate-500 mt-2">
          Cost of {formData.weeklyHours}h/week in manual tasks @ $50/hr
        </p>
      </div>

      {/* Card 2: Revenue at Risk */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-slate-400 text-sm">Revenue at Risk</span>
          <svg
            className="w-5 h-5 text-slate-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
            />
          </svg>
        </div>
        <p className="text-3xl font-bold text-white">
          {formatCurrency(metrics.annualRevenueLeak)}
        </p>
        <p className="text-sm text-slate-500 mt-2">
          Lost due to slow lead response times
        </p>
      </div>

      {/* Card 3: Efficiency Gain (Emerald) */}
      <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-emerald-400 text-sm font-medium">
            Potential Efficiency Gain
          </span>
          <svg
            className="w-5 h-5 text-emerald-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
        </div>
        <p className="text-3xl font-bold text-emerald-400">
          {formatCurrency(metrics.efficiencyGain)}
        </p>
        <p className="text-sm text-emerald-400/70 mt-2">
          70% of labor costs recoverable with automation
        </p>
      </div>

      {/* Total Loss Summary */}
      <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4 text-center">
        <p className="text-slate-400 text-sm mb-1">Total Annual Impact</p>
        <p className="text-2xl font-bold text-white">
          {formatCurrency(metrics.totalAnnualLoss)}
        </p>
      </div>

      {/* CTA Button */}
      <button
        onClick={handleSubmit}
        disabled={isSubmitting || !formData.name || !formData.email}
        className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
      >
        {isSubmitting ? (
          <span className="flex items-center justify-center">
            <svg
              className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Processing...
          </span>
        ) : (
          'Get My 30-Day Automation Roadmap'
        )}
      </button>

      <p className="text-xs text-slate-500 text-center">
        We respect your privacy. No spam, ever.
      </p>
    </div>
  );

  // Success State
  const renderSuccessState = () => (
    <div className="space-y-6 text-center py-8">
      <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-500/20 rounded-full">
        <svg
          className="w-10 h-10 text-emerald-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>

      <div>
        <h2 className="text-2xl font-semibold text-white mb-2">
          You're All Set, {formData.name.split(' ')[0]}!
        </h2>
        <p className="text-slate-400">
          Your personalized ROI analysis and 30-Day Automation Roadmap are on
          their way to <span className="text-emerald-400">{formData.email}</span>
        </p>
      </div>

      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
        <p className="text-sm text-slate-400">
          While you wait, here's what you can expect:
        </p>
        <ul className="mt-3 space-y-2 text-left">
          {[
            `Detailed breakdown of your ${formatCurrency(metrics.totalAnnualLoss)} annual loss`,
            'Phase 1: Quick wins (Week 1-2)',
            'Phase 2: System integration (Week 3-4)',
            'Phase 3: Scale & optimize (Month 2+)',
          ].map((item, idx) => (
            <li key={idx} className="flex items-start text-sm text-slate-300">
              <svg
                className="w-4 h-4 text-emerald-400 mr-2 mt-0.5 flex-shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              {item}
            </li>
          ))}
        </ul>
      </div>

      <button
        onClick={() => {
          setCurrentStep(0);
          setIsSubmitted(false);
          setFormData({
            monthlyRevenue: 50000,
            weeklyHours: 20,
            responseTime: '15-60m',
            teamSize: '1',
            name: '',
            email: '',
          });
        }}
        className="text-emerald-400 hover:text-emerald-300 text-sm font-medium"
      >
        Calculate Another ROI
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0A192F] py-8 px-4 sm:px-6">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Automation ROI Calculator
          </h1>
          <p className="text-slate-400 text-sm">
            Discover how much revenue your manual processes are costing you
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl">
          {/* Progress Bar */}
          {currentStep < 5 && !isSubmitted && (
            <div className="mb-8">
              <div className="flex justify-between text-xs text-slate-500 mb-2">
                <span>Step {currentStep + 1} of 6</span>
                <span>{Math.round(getProgressPercentage())}% complete</span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${getProgressPercentage()}%` }}
                />
              </div>
            </div>
          )}

          {/* Form Steps (0-3) */}
          {!isSubmitted && currentStep < 4 && (
            <>
              <div className="min-h-[320px]">
                {currentStep === 0 && renderRevenueStep()}
                {currentStep === 1 && renderHoursStep()}
                {currentStep === 2 && renderResponseTimeStep()}
                {currentStep === 3 && renderTeamSizeStep()}
              </div>

              {/* Navigation Buttons */}
              <div className="flex gap-3 mt-8">
                {currentStep > 0 && (
                  <button
                    onClick={handleBack}
                    className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl transition-colors"
                  >
                    Back
                  </button>
                )}
                <button
                  onClick={handleNext}
                  className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  Continue
                </button>
              </div>
            </>
          )}

          {/* Step 4: Lead Capture */}
          {!isSubmitted && currentStep === 4 && (
            <>
              <div className="min-h-[320px]">{renderLeadCaptureStep()}</div>
              <div className="flex gap-3 mt-8">
                <button
                  onClick={handleBack}
                  className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleNext}
                  disabled={!formData.name || !formData.email}
                  className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  See My Results
                </button>
              </div>
            </>
          )}

          {/* Step 5: Results Dashboard (before submission) */}
          {!isSubmitted && currentStep === 5 && (
            <>
              <div className="min-h-[320px]">{renderResultsDashboard()}</div>
              <div className="flex gap-3 mt-8">
                <button
                  onClick={handleBack}
                  className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="flex-1 py-4 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Sending...
                    </span>
                  ) : (
                    'Get My 30-Day Automation Roadmap'
                  )}
                </button>
              </div>
            </>
          )}

          {/* Success State (after submission) */}
          {isSubmitted && renderSuccessState()}
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-slate-500 text-xs">
            © {new Date().getFullYear()} Kratos Lead Gen. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AutomationROICalculator;
