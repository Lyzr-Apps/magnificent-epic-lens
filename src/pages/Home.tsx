import { useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Calculator,
  Download,
  RotateCw,
  Loader2,
  AlertCircle,
  CheckCircle,
  DollarSign,
  Users,
  Zap,
  FileText,
  Database,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { callAIAgent } from '@/utils/aiAgent'

// Type definitions
interface AgentBreakdown {
  agent_name: string
  purpose: string
  complexity: string
}

interface TokenEstimate {
  input: number
  output: number
}

interface CostBreakdown {
  agent_creation_costs: number
  kb_creation_cost: number
  kb_query_costs_monthly: number
  model_api_costs_monthly: number
  session_costs_monthly: number
  total_monthly_cost: number
}

interface CalculatorResult {
  status: string
  result: {
    architecture_pattern: string
    agents_count: number
    agents_breakdown: AgentBreakdown[]
    kb_required: boolean
    estimated_sessions_monthly: number
    estimated_requests_daily: number
    average_tokens_per_request: TokenEstimate
    cost_breakdown: CostBreakdown
    total_deployment_cost: number
    total_monthly_estimate: number
    architecture_recommendation: string
    key_assumptions: string[]
    optimization_suggestions: string[]
  }
  metadata: {
    agent_name: string
    timestamp: string
    model_used: string
  }
}

// Agent ID
const AGENT_ID = '695e421d571aa23089e7ac31'

// Header Component
function Header() {
  return (
    <header className="bg-[#1a1f36] text-white py-8 px-6 shadow-lg">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Calculator className="h-8 w-8 text-[#4f6ef7]" />
            <div>
              <h1 className="text-3xl font-bold">Lyzr Credit Calculator</h1>
              <p className="text-gray-400 text-sm">AI Agent Architecture & Cost Estimator</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-400">Powered by Lyzr Studio</p>
          </div>
        </div>
      </div>
    </header>
  )
}

// Parameters Panel Component
function ParametersPanel({
  estimatedSessions,
  setEstimatedSessions,
  knowledgeBaseDocs,
  setKnowledgeBaseDocs,
  conversationTurns,
  setConversationTurns,
  raiEnabled,
  setRaiEnabled,
}: {
  estimatedSessions: number
  setEstimatedSessions: (value: number) => void
  knowledgeBaseDocs: number
  setKnowledgeBaseDocs: (value: number) => void
  conversationTurns: number
  setConversationTurns: (value: number) => void
  raiEnabled: boolean
  setRaiEnabled: (value: boolean) => void
}) {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <Card className="border border-gray-200">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger className="w-full">
          <CardHeader className="cursor-pointer hover:bg-gray-50 transition-colors">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Estimation Parameters</CardTitle>
              <ChevronDown className={cn('h-5 w-5 transition-transform', isOpen && 'rotate-180')} />
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="space-y-6 pt-6 border-t">
            {/* Expected Monthly Sessions */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Expected Monthly Sessions</Label>
                <span className="text-lg font-bold text-[#4f6ef7]">{estimatedSessions.toLocaleString()}</span>
              </div>
              <Slider
                value={[estimatedSessions]}
                onValueChange={(value) => setEstimatedSessions(value[0])}
                min={100}
                max={50000}
                step={100}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>100</span>
                <span>50,000</span>
              </div>
            </div>

            {/* Knowledge Base Documents */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Knowledge Base Documents</Label>
                <span className="text-lg font-bold text-[#4f6ef7]">{knowledgeBaseDocs}</span>
              </div>
              <Slider
                value={[knowledgeBaseDocs]}
                onValueChange={(value) => setKnowledgeBaseDocs(value[0])}
                min={0}
                max={1000}
                step={10}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>0</span>
                <span>1,000</span>
              </div>
            </div>

            {/* Average Conversation Turns */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Avg Conversation Turns</Label>
                <span className="text-lg font-bold text-[#4f6ef7]">{conversationTurns}</span>
              </div>
              <Slider
                value={[conversationTurns]}
                onValueChange={(value) => setConversationTurns(value[0])}
                min={1}
                max={50}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>1</span>
                <span>50</span>
              </div>
            </div>

            {/* RAI Toggle */}
            <div className="flex items-center justify-between pt-3 border-t">
              <div>
                <Label className="text-base font-semibold">Responsible AI Enabled</Label>
                <p className="text-sm text-gray-500 mt-1">Enable content moderation and safety features</p>
              </div>
              <Switch checked={raiEnabled} onCheckedChange={setRaiEnabled} />
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}

// Cost Table Component
function CostTable({
  title,
  rows,
}: {
  title: string
  rows: Array<{ label: string; quantity: string | number; cost: number }>
}) {
  return (
    <div className="space-y-3">
      <h4 className="font-semibold text-gray-900">{title}</h4>
      <Table className="text-sm">
        <TableHeader>
          <TableRow className="border-b border-gray-200">
            <TableHead className="text-left">Item</TableHead>
            <TableHead className="text-right">Quantity</TableHead>
            <TableHead className="text-right">Cost (USD)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, idx) => (
            <TableRow key={idx} className="border-b border-gray-100">
              <TableCell className="text-gray-700">{row.label}</TableCell>
              <TableCell className="text-right text-gray-600">{row.quantity}</TableCell>
              <TableCell className="text-right font-semibold text-gray-900">${row.cost.toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

// Architecture Overview Component
function ArchitectureOverview({ result }: { result: CalculatorResult['result'] }) {
  const getPatternColor = (pattern: string) => {
    switch (pattern) {
      case 'SINGLE-AGENT':
        return 'bg-blue-100 text-blue-800'
      case 'MULTI-AGENT':
        return 'bg-purple-100 text-purple-800'
      case 'MANAGER-SUBAGENT':
        return 'bg-indigo-100 text-indigo-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getComplexityIcon = (complexity: string) => {
    switch (complexity) {
      case 'low':
        return <Users className="h-4 w-4 text-green-600" />
      case 'medium':
        return <Zap className="h-4 w-4 text-yellow-600" />
      case 'high':
        return <Calculator className="h-4 w-4 text-red-600" />
      default:
        return null
    }
  }

  return (
    <Card className="border border-gray-200">
      <CardHeader>
        <CardTitle>Architecture Overview</CardTitle>
        <CardDescription>Recommended multi-agent system design</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Pattern Badge */}
        <div className="flex items-center gap-3">
          <span className="text-gray-600 font-medium">Pattern:</span>
          <Badge className={cn('text-sm font-semibold', getPatternColor(result.architecture_pattern))}>
            {result.architecture_pattern}
          </Badge>
          <span className="text-gray-600 font-medium ml-4">Agents: {result.agents_count}</span>
        </div>

        <Separator />

        {/* Agents List */}
        <div className="space-y-3">
          <h4 className="font-semibold text-gray-900">Agents in System</h4>
          <div className="space-y-3">
            {result.agents_breakdown.map((agent, idx) => (
              <div key={idx} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-900">{agent.agent_name}</span>
                      <div className="flex items-center gap-1">
                        {getComplexityIcon(agent.complexity)}
                        <span className="text-xs font-medium text-gray-600 capitalize">{agent.complexity}</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">{agent.purpose}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <Separator />

        {/* Architecture Flow (Text-based diagram) */}
        <div className="space-y-2">
          <h4 className="font-semibold text-gray-900">System Flow</h4>
          <div className="font-mono text-xs bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
            <div className="space-y-2">
              <div>User Input</div>
              <div className="text-gray-500">↓</div>
              <div className="text-[#4f6ef7]">
                {result.agents_count > 1 ? (
                  <>
                    Manager Agent (Routing & Orchestration)
                    <div className="text-gray-500 ml-4">├─ {result.agents_breakdown[0]?.agent_name || 'Sub Agent 1'}</div>
                    <div className="text-gray-500 ml-4">└─ {result.agents_breakdown[1]?.agent_name || 'Sub Agent 2'}</div>
                  </>
                ) : (
                  <>Single Agent Processing</>
                )}
              </div>
              <div className="text-gray-500">↓</div>
              <div>Response</div>
            </div>
          </div>
        </div>

        {/* KB Status */}
        <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <Database className="h-4 w-4 text-blue-600" />
          <span className="text-sm text-blue-900">
            Knowledge Base {result.kb_required ? 'Required' : 'Not Required'}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

// Cost Breakdown Component
function CostBreakdownCard({ result }: { result: CalculatorResult['result'] }) {
  const costs = result.cost_breakdown

  return (
    <Card className="border border-gray-200">
      <CardHeader>
        <CardTitle>Cost Breakdown Analysis</CardTitle>
        <CardDescription>Detailed cost estimation by category</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Creation Costs */}
        <CostTable
          title="Creation Costs (One-time)"
          rows={[
            { label: 'Agent Creation', quantity: result.agents_count, cost: costs.agent_creation_costs },
            {
              label: 'Knowledge Base Setup',
              quantity: result.kb_required ? '1' : '0',
              cost: costs.kb_creation_cost,
            },
          ]}
        />

        <Separator className="bg-gray-200" />

        {/* Runtime Costs */}
        <CostTable
          title="Runtime Costs (Monthly)"
          rows={[
            {
              label: 'KB Query Costs',
              quantity: `${result.estimated_requests_daily * 30} queries`,
              cost: costs.kb_query_costs_monthly,
            },
            {
              label: 'Model API Costs',
              quantity: `${result.average_tokens_per_request.input + result.average_tokens_per_request.output} tokens/req`,
              cost: costs.model_api_costs_monthly,
            },
            { label: 'Session Costs', quantity: result.estimated_sessions_monthly, cost: costs.session_costs_monthly },
          ]}
        />

        <Separator className="bg-gray-200" />

        {/* Token Costs */}
        <div className="space-y-3">
          <h4 className="font-semibold text-gray-900">Token Estimates</h4>
          <Table className="text-sm">
            <TableHeader>
              <TableRow className="border-b border-gray-200">
                <TableHead className="text-left">Type</TableHead>
                <TableHead className="text-right">Tokens/Request</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow className="border-b border-gray-100">
                <TableCell className="text-gray-700">Input Tokens</TableCell>
                <TableCell className="text-right font-semibold">
                  {result.average_tokens_per_request.input.toLocaleString()}
                </TableCell>
              </TableRow>
              <TableRow className="border-b border-gray-100">
                <TableCell className="text-gray-700">Output Tokens</TableCell>
                <TableCell className="text-right font-semibold">
                  {result.average_tokens_per_request.output.toLocaleString()}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="text-gray-700 font-semibold">Total Tokens/Request</TableCell>
                <TableCell className="text-right font-bold text-[#4f6ef7]">
                  {(result.average_tokens_per_request.input + result.average_tokens_per_request.output).toLocaleString()}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}

// Monthly Estimate Component
function MonthlyEstimate({ total, deployment }: { total: number; deployment: number }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Card className="border-2 border-[#4f6ef7] bg-gradient-to-br from-blue-50 to-white">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-gray-600">Total Monthly Cost</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-[#4f6ef7]">${total.toFixed(2)}</span>
            <span className="text-gray-600">/month</span>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-gray-200 bg-gray-50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-gray-600">Deployment Cost</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-gray-900">${deployment.toFixed(2)}</span>
            <span className="text-gray-600 text-sm">one-time</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Assumptions & Suggestions Component
function AssumptionsPanel({ assumptions, suggestions }: { assumptions: string[]; suggestions: string[] }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Card className="border border-gray-200">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger className="w-full">
          <CardHeader className="cursor-pointer hover:bg-gray-50 transition-colors">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Details & Assumptions</CardTitle>
              <ChevronDown className={cn('h-5 w-5 transition-transform', isOpen && 'rotate-180')} />
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="space-y-6 pt-6 border-t">
            {/* Assumptions */}
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900">Key Assumptions</h4>
              <ul className="space-y-2">
                {assumptions.map((assumption, idx) => (
                  <li key={idx} className="flex gap-3 text-sm text-gray-700">
                    <span className="text-[#4f6ef7] font-bold mt-0.5">•</span>
                    <span>{assumption}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Separator />

            {/* Optimization Suggestions */}
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900">Optimization Suggestions</h4>
              <ul className="space-y-2">
                {suggestions.map((suggestion, idx) => (
                  <li key={idx} className="flex gap-3 text-sm text-gray-700">
                    <Zap className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}

// Pricing Reference Component
function PricingReference() {
  return (
    <Card className="border border-gray-200 bg-gray-50">
      <Accordion type="single" collapsible defaultValue="">
        <AccordionItem value="pricing">
          <AccordionTrigger className="px-6">
            <span className="font-semibold">Lyzr Pricing Reference</span>
          </AccordionTrigger>
          <AccordionContent className="px-6 pb-6">
            <div className="space-y-6">
              <div className="space-y-2">
                <h4 className="font-semibold text-gray-900">Agent Creation</h4>
                <p className="text-sm text-gray-600">$0.50 per agent (one-time)</p>
              </div>

              <Separator />

              <div className="space-y-2">
                <h4 className="font-semibold text-gray-900">Knowledge Base</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Setup: $2.00 (one-time)</li>
                  <li>• Queries: $0.02 per query</li>
                </ul>
              </div>

              <Separator />

              <div className="space-y-2">
                <h4 className="font-semibold text-gray-900">Model API Calls</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Input: $0.015 per 1K tokens</li>
                  <li>• Output: $0.06 per 1K tokens</li>
                </ul>
              </div>

              <Separator />

              <div className="space-y-2">
                <h4 className="font-semibold text-gray-900">Sessions</h4>
                <p className="text-sm text-gray-600">$0.001 per session</p>
              </div>

              <Separator />

              <div className="space-y-2">
                <h4 className="font-semibold text-gray-900">Responsible AI</h4>
                <p className="text-sm text-gray-600">$0.01 per request (optional)</p>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  )
}

// Main Home Component
export default function Home() {
  const [problemStatement, setProblemStatement] = useState(
    'Build a customer support chatbot that answers questions from product documentation and escalates complex issues via email'
  )
  const [estimatedSessions, setEstimatedSessions] = useState(1000)
  const [knowledgeBaseDocs, setKnowledgeBaseDocs] = useState(10)
  const [conversationTurns, setConversationTurns] = useState(5)
  const [raiEnabled, setRaiEnabled] = useState(false)

  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<CalculatorResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleCalculate = async () => {
    if (!problemStatement.trim()) {
      setError('Please enter a problem statement')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const message = `
Problem Statement: ${problemStatement}

Parameters:
- Expected Monthly Sessions: ${estimatedSessions}
- Knowledge Base Documents: ${knowledgeBaseDocs}
- Average Conversation Turns: ${conversationTurns}
- Responsible AI Enabled: ${raiEnabled}

Please analyze this use case and provide a detailed cost estimate with architecture recommendations.
      `.trim()

      const response = await callAIAgent(message, AGENT_ID)

      if (response.success && response.response) {
        const calculatorResult = response.response as CalculatorResult
        setResult(calculatorResult)
      } else {
        setError(response.error || 'Failed to calculate estimate. Please try again.')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setProblemStatement(
      'Build a customer support chatbot that answers questions from product documentation and escalates complex issues via email'
    )
    setEstimatedSessions(1000)
    setKnowledgeBaseDocs(10)
    setConversationTurns(5)
    setRaiEnabled(false)
    setResult(null)
    setError(null)
  }

  const handleExport = () => {
    if (!result) return

    const content = `
LYZR CREDIT CALCULATOR - COST ESTIMATE REPORT
=============================================

Generated: ${new Date().toISOString()}

ARCHITECTURE PATTERN
${result.result.architecture_pattern}

AGENTS (${result.result.agents_count})
${result.result.agents_breakdown.map((agent) => `- ${agent.agent_name} (${agent.complexity} complexity): ${agent.purpose}`).join('\n')}

COST BREAKDOWN
==============
One-Time Costs:
- Agent Creation: $${result.result.cost_breakdown.agent_creation_costs.toFixed(2)}
- KB Setup: $${result.result.cost_breakdown.kb_creation_cost.toFixed(2)}
Total Deployment: $${result.result.total_deployment_cost.toFixed(2)}

Monthly Costs:
- KB Queries: $${result.result.cost_breakdown.kb_query_costs_monthly.toFixed(2)}
- Model API: $${result.result.cost_breakdown.model_api_costs_monthly.toFixed(2)}
- Sessions: $${result.result.cost_breakdown.session_costs_monthly.toFixed(2)}
Total Monthly: $${result.result.total_monthly_estimate.toFixed(2)}

KEY ASSUMPTIONS
${result.result.key_assumptions.map((assumption) => `- ${assumption}`).join('\n')}

OPTIMIZATION SUGGESTIONS
${result.result.optimization_suggestions.map((suggestion) => `- ${suggestion}`).join('\n')}
    `.trim()

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `lyzr-estimate-${new Date().toISOString().split('T')[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-5 gap-8">
          {/* LEFT PANEL - Input Section (40% = 2 cols) */}
          <div className="col-span-2 space-y-6">
            {/* Problem Statement Card */}
            <Card className="border border-gray-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-[#4f6ef7]" />
                  Problem Statement
                </CardTitle>
                <CardDescription>Describe your agent use case in detail</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Textarea
                  value={problemStatement}
                  onChange={(e) => setProblemStatement(e.target.value.slice(0, 2000))}
                  placeholder="Describe your agent use case..."
                  className="min-h-40 resize-none"
                  maxLength={2000}
                />
                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span>Describe your use case for accurate cost estimation</span>
                  <span className="font-semibold">{problemStatement.length} / 2000</span>
                </div>
              </CardContent>
            </Card>

            {/* Parameters Card */}
            <ParametersPanel
              estimatedSessions={estimatedSessions}
              setEstimatedSessions={setEstimatedSessions}
              knowledgeBaseDocs={knowledgeBaseDocs}
              setKnowledgeBaseDocs={setKnowledgeBaseDocs}
              conversationTurns={conversationTurns}
              setConversationTurns={setConversationTurns}
              raiEnabled={raiEnabled}
              setRaiEnabled={setRaiEnabled}
            />

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                onClick={handleCalculate}
                disabled={loading}
                className="flex-1 bg-[#4f6ef7] hover:bg-blue-700 text-white font-semibold h-11"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Calculator className="h-4 w-4 mr-2" />
                    Calculate Estimate
                  </>
                )}
              </Button>
              <Button
                onClick={handleReset}
                variant="outline"
                className="flex-1 border-gray-300 hover:bg-gray-50 font-semibold h-11"
              >
                <RotateCw className="h-4 w-4 mr-2" />
                Reset
              </Button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-red-900">Error</h4>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="flex gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <Loader2 className="h-5 w-5 text-blue-600 flex-shrink-0 animate-spin" />
                <div>
                  <h4 className="font-semibold text-blue-900">Analyzing Architecture</h4>
                  <p className="text-sm text-blue-700 mt-1">Calculating costs and recommendations...</p>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT PANEL - Results Section (60% = 3 cols) */}
          <div className="col-span-3 space-y-6">
            {!result ? (
              <Card className="border border-gray-300 bg-gradient-to-br from-gray-50 to-white min-h-96 flex items-center justify-center">
                <div className="text-center space-y-4">
                  <Calculator className="h-12 w-12 text-gray-400 mx-auto" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Ready to Calculate?</h3>
                    <p className="text-gray-600 mt-2">
                      Enter your problem statement and parameters to get a detailed cost estimate and architecture
                      recommendation.
                    </p>
                  </div>
                  {loading && (
                    <div className="flex items-center justify-center gap-2 text-[#4f6ef7]">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span className="font-medium">Processing...</span>
                    </div>
                  )}
                </div>
              </Card>
            ) : (
              <>
                {/* Success Message */}
                <div className="flex gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-green-900">Estimate Calculated Successfully</h4>
                    <p className="text-sm text-green-700 mt-1">
                      Architecture pattern identified: {result.result.architecture_pattern}
                    </p>
                  </div>
                </div>

                {/* Architecture Overview */}
                <ArchitectureOverview result={result.result} />

                {/* Monthly Estimate Highlight */}
                <MonthlyEstimate
                  total={result.result.total_monthly_estimate}
                  deployment={result.result.total_deployment_cost}
                />

                {/* Cost Breakdown */}
                <CostBreakdownCard result={result.result} />

                {/* Assumptions */}
                <AssumptionsPanel
                  assumptions={result.result.key_assumptions}
                  suggestions={result.result.optimization_suggestions}
                />

                {/* Export Button */}
                <Button
                  onClick={handleExport}
                  className="w-full bg-[#4f6ef7] hover:bg-blue-700 text-white font-semibold h-11"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export Summary
                </Button>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Footer Section */}
      <footer className="mt-16 bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <PricingReference />

          <div className="mt-8 text-center text-sm text-gray-600">
            <p>© 2024 Lyzr Studio. All rights reserved. Pricing subject to change.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
