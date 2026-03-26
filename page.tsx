'use client'

import { useState, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Banknote, Coins, RefreshCw, Calculator, DollarSign, IndianRupee, Euro, PoundSterling } from 'lucide-react'

// Currency configurations with denominations
const CURRENCIES = {
  INR: {
    name: 'Indian Rupee',
    symbol: '₹',
    icon: IndianRupee,
    bills: [
      { value: 2000, label: '₹2000', color: 'bg-orange-500' },
      { value: 500, label: '₹500', color: 'bg-gray-600' },
      { value: 200, label: '₹200', color: 'bg-orange-400' },
      { value: 100, label: '₹100', color: 'bg-blue-500' },
      { value: 50, label: '₹50', color: 'bg-purple-500' },
      { value: 20, label: '₹20', color: 'bg-green-500' },
      { value: 10, label: '₹10', color: 'bg-red-400' },
    ],
    coins: [
      { value: 10, label: '₹10 Coin', shortLabel: '₹10', color: 'bg-amber-600' },
      { value: 5, label: '₹5 Coin', shortLabel: '₹5', color: 'bg-yellow-700' },
      { value: 2, label: '₹2 Coin', shortLabel: '₹2', color: 'bg-yellow-600' },
      { value: 1, label: '₹1 Coin', shortLabel: '₹1', color: 'bg-slate-500' },
    ],
  },
  USD: {
    name: 'US Dollar',
    symbol: '$',
    icon: DollarSign,
    bills: [
      { value: 100, label: '$100', color: 'bg-blue-500' },
      { value: 50, label: '$50', color: 'bg-red-400' },
      { value: 20, label: '$20', color: 'bg-green-500' },
      { value: 10, label: '$10', color: 'bg-yellow-500' },
      { value: 5, label: '$5', color: 'bg-purple-500' },
      { value: 1, label: '$1', color: 'bg-gray-500' },
    ],
    coins: [
      { value: 0.25, label: 'Quarter', shortLabel: '25¢', color: 'bg-amber-600' },
      { value: 0.10, label: 'Dime', shortLabel: '10¢', color: 'bg-slate-400' },
      { value: 0.05, label: 'Nickel', shortLabel: '5¢', color: 'bg-gray-500' },
      { value: 0.01, label: 'Penny', shortLabel: '1¢', color: 'bg-orange-600' },
    ],
  },
  EUR: {
    name: 'Euro',
    symbol: '€',
    icon: Euro,
    bills: [
      { value: 500, label: '€500', color: 'bg-purple-600' },
      { value: 200, label: '€200', color: 'bg-yellow-500' },
      { value: 100, label: '€100', color: 'bg-green-600' },
      { value: 50, label: '€50', color: 'bg-orange-500' },
      { value: 20, label: '€20', color: 'bg-blue-500' },
      { value: 10, label: '€10', color: 'bg-red-400' },
      { value: 5, label: '€5', color: 'bg-gray-500' },
    ],
    coins: [
      { value: 2, label: '€2', shortLabel: '€2', color: 'bg-amber-600' },
      { value: 1, label: '€1', shortLabel: '€1', color: 'bg-yellow-500' },
      { value: 0.50, label: '50 cent', shortLabel: '50¢', color: 'bg-orange-500' },
      { value: 0.20, label: '20 cent', shortLabel: '20¢', color: 'bg-slate-400' },
      { value: 0.10, label: '10 cent', shortLabel: '10¢', color: 'bg-amber-400' },
    ],
  },
  GBP: {
    name: 'British Pound',
    symbol: '£',
    icon: PoundSterling,
    bills: [
      { value: 50, label: '£50', color: 'bg-red-500' },
      { value: 20, label: '£20', color: 'bg-purple-500' },
      { value: 10, label: '£10', color: 'bg-orange-500' },
      { value: 5, label: '£5', color: 'bg-blue-500' },
    ],
    coins: [
      { value: 2, label: '£2', shortLabel: '£2', color: 'bg-amber-600' },
      { value: 1, label: '£1', shortLabel: '£1', color: 'bg-yellow-500' },
      { value: 0.50, label: '50p', shortLabel: '50p', color: 'bg-purple-500' },
      { value: 0.20, label: '20p', shortLabel: '20p', color: 'bg-slate-400' },
      { value: 0.10, label: '10p', shortLabel: '10p', color: 'bg-amber-400' },
    ],
  },
}

type CurrencyCode = keyof typeof CURRENCIES

interface DenominationCount {
  [key: string]: number
}

// Calculator Button Component (defined outside render)
interface CalcButtonProps {
  value: string
  onClick: () => void
  className?: string
}

function CalcButton({ value, onClick, className = '' }: CalcButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`h-14 text-xl font-semibold rounded-xl transition-all active:scale-95 ${className}`}
    >
      {value}
    </button>
  )
}

// Calculator Component
function CalculatorPanel() {
  const [display, setDisplay] = useState('0')
  const [firstOperand, setFirstOperand] = useState<number | null>(null)
  const [operator, setOperator] = useState<string | null>(null)
  const [waitingForSecondOperand, setWaitingForSecondOperand] = useState(false)

  const inputDigit = (digit: string) => {
    if (waitingForSecondOperand) {
      setDisplay(digit)
      setWaitingForSecondOperand(false)
    } else {
      setDisplay(display === '0' ? digit : display + digit)
    }
  }

  const inputDecimal = () => {
    if (waitingForSecondOperand) {
      setDisplay('0.')
      setWaitingForSecondOperand(false)
      return
    }
    if (!display.includes('.')) {
      setDisplay(display + '.')
    }
  }

  const clear = () => {
    setDisplay('0')
    setFirstOperand(null)
    setOperator(null)
    setWaitingForSecondOperand(false)
  }

  const handleOperator = (nextOperator: string) => {
    const inputValue = parseFloat(display)

    if (firstOperand === null) {
      setFirstOperand(inputValue)
    } else if (operator) {
      const result = calculate(firstOperand, inputValue, operator)
      setDisplay(String(result))
      setFirstOperand(result)
    }

    setWaitingForSecondOperand(true)
    setOperator(nextOperator)
  }

  const calculate = (first: number, second: number, op: string): number => {
    switch (op) {
      case '+':
        return first + second
      case '-':
        return first - second
      case '×':
        return first * second
      case '÷':
        return second !== 0 ? first / second : 0
      default:
        return second
    }
  }

  const handleEquals = () => {
    if (operator === null || firstOperand === null) return

    const inputValue = parseFloat(display)
    const result = calculate(firstOperand, inputValue, operator)

    setDisplay(String(result))
    setFirstOperand(null)
    setOperator(null)
    setWaitingForSecondOperand(false)
  }

  const handlePercentage = () => {
    const value = parseFloat(display)
    setDisplay(String(value / 100))
  }

  const handlePlusMinus = () => {
    const value = parseFloat(display)
    setDisplay(String(value * -1))
  }

  return (
    <Card className="shadow-lg border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5" />
          Calculator
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="bg-slate-100 dark:bg-slate-900 rounded-xl p-4 mb-4">
          <div className="text-right text-3xl font-bold text-slate-800 dark:text-slate-100 overflow-x-auto">
            {display}
          </div>
          {operator && (
            <div className="text-right text-sm text-slate-500 dark:text-slate-400 mt-1">
              {firstOperand} {operator}
            </div>
          )}
        </div>
        
        <div className="grid grid-cols-4 gap-2">
          <CalcButton 
            value="C" 
            onClick={clear} 
            className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50"
          />
          <CalcButton 
            value="±" 
            onClick={handlePlusMinus} 
            className="bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600"
          />
          <CalcButton 
            value="%" 
            onClick={handlePercentage} 
            className="bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600"
          />
          <CalcButton 
            value="÷" 
            onClick={() => handleOperator('÷')} 
            className="bg-amber-500 text-white hover:bg-amber-600"
          />

          <CalcButton value="7" onClick={() => inputDigit('7')} className="bg-white dark:bg-slate-600 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-500" />
          <CalcButton value="8" onClick={() => inputDigit('8')} className="bg-white dark:bg-slate-600 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-500" />
          <CalcButton value="9" onClick={() => inputDigit('9')} className="bg-white dark:bg-slate-600 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-500" />
          <CalcButton 
            value="×" 
            onClick={() => handleOperator('×')} 
            className="bg-amber-500 text-white hover:bg-amber-600"
          />

          <CalcButton value="4" onClick={() => inputDigit('4')} className="bg-white dark:bg-slate-600 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-500" />
          <CalcButton value="5" onClick={() => inputDigit('5')} className="bg-white dark:bg-slate-600 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-500" />
          <CalcButton value="6" onClick={() => inputDigit('6')} className="bg-white dark:bg-slate-600 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-500" />
          <CalcButton 
            value="-" 
            onClick={() => handleOperator('-')} 
            className="bg-amber-500 text-white hover:bg-amber-600"
          />

          <CalcButton value="1" onClick={() => inputDigit('1')} className="bg-white dark:bg-slate-600 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-500" />
          <CalcButton value="2" onClick={() => inputDigit('2')} className="bg-white dark:bg-slate-600 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-500" />
          <CalcButton value="3" onClick={() => inputDigit('3')} className="bg-white dark:bg-slate-600 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-500" />
          <CalcButton 
            value="+" 
            onClick={() => handleOperator('+')} 
            className="bg-amber-500 text-white hover:bg-amber-600"
          />

          <CalcButton value="0" onClick={() => inputDigit('0')} className="col-span-2 bg-white dark:bg-slate-600 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-500" />
          <CalcButton value="." onClick={inputDecimal} className="bg-white dark:bg-slate-600 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-500" />
          <CalcButton 
            value="=" 
            onClick={handleEquals} 
            className="bg-green-500 text-white hover:bg-green-600"
          />
        </div>
      </CardContent>
    </Card>
  )
}

// Currency Counter Component
function CurrencyCounter() {
  const [currency, setCurrency] = useState<CurrencyCode>('INR')
  const [bills, setBills] = useState<DenominationCount>({})
  const [coins, setCoins] = useState<DenominationCount>({})

  const currentCurrency = CURRENCIES[currency]
  const CurrencyIcon = currentCurrency.icon

  // Reset counts when currency changes
  const handleCurrencyChange = (newCurrency: CurrencyCode) => {
    setCurrency(newCurrency)
    setBills({})
    setCoins({})
  }

  const handleBillChange = useCallback((value: number, count: string) => {
    const numCount = parseInt(count) || 0
    setBills(prev => ({ ...prev, [value]: Math.max(0, numCount) }))
  }, [])

  const handleCoinChange = useCallback((value: number, count: string) => {
    const numCount = parseInt(count) || 0
    setCoins(prev => ({ ...prev, [value]: Math.max(0, numCount) }))
  }, [])

  const calculateBillsTotal = useCallback(() => {
    return currentCurrency.bills.reduce(
      (total, bill) => total + (bills[bill.value] || 0) * bill.value,
      0
    )
  }, [bills, currentCurrency.bills])

  const calculateCoinsTotal = useCallback(() => {
    return currentCurrency.coins.reduce(
      (total, coin) => total + (coins[coin.value] || 0) * coin.value,
      0
    )
  }, [coins, currentCurrency.coins])

  const calculateGrandTotal = useCallback(() => {
    return calculateBillsTotal() + calculateCoinsTotal()
  }, [calculateBillsTotal, calculateCoinsTotal])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  const handleReset = () => {
    setBills({})
    setCoins({})
  }

  const totalBillsCount = Object.values(bills).reduce((sum, count) => sum + count, 0)
  const totalCoinsCount = Object.values(coins).reduce((sum, count) => sum + count, 0)

  return (
    <div className="space-y-6">
      {/* Currency Selector */}
      <Card className="shadow-lg border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-2">
              <CurrencyIcon className="w-6 h-6 text-primary" />
              <span className="text-lg font-medium">Select Currency</span>
            </div>
            <Select value={currency} onValueChange={(value) => handleCurrencyChange(value as CurrencyCode)}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Select currency" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(CURRENCIES).map(([code, data]) => {
                  const Icon = data.icon
                  return (
                    <SelectItem key={code} value={code}>
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4" />
                        {data.name} ({data.symbol})
                      </div>
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Bills Section */}
      <Card className="shadow-lg border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <Banknote className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <CardTitle className="text-xl">Notes / Bills</CardTitle>
              <CardDescription>
                {totalBillsCount} note{totalBillsCount !== 1 ? 's' : ''} • {formatCurrency(calculateBillsTotal())}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {currentCurrency.bills.map((bill) => (
              <div key={`${currency}-bill-${bill.value}`} className="space-y-2">
                <Label
                  htmlFor={`bill-${bill.value}`}
                  className="flex items-center gap-2 text-sm font-medium"
                >
                  <span className={`w-3 h-3 rounded-full ${bill.color}`} />
                  {bill.label}
                </Label>
                <div className="relative">
                  <Input
                    id={`bill-${bill.value}`}
                    type="number"
                    min="0"
                    value={bills[bill.value] || ''}
                    onChange={(e) => handleBillChange(bill.value, e.target.value)}
                    placeholder="0"
                    className="text-center text-lg font-semibold"
                  />
                </div>
                <div className="text-center text-sm text-slate-500 dark:text-slate-400">
                  = {formatCurrency((bills[bill.value] || 0) * bill.value)}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Coins Section */}
      <Card className="shadow-lg border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
              <Coins className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <CardTitle className="text-xl">Coins</CardTitle>
              <CardDescription>
                {totalCoinsCount} coin{totalCoinsCount !== 1 ? 's' : ''} • {formatCurrency(calculateCoinsTotal())}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {currentCurrency.coins.map((coin) => (
              <div key={`${currency}-coin-${coin.value}`} className="space-y-2">
                <Label
                  htmlFor={`coin-${coin.value}`}
                  className="flex items-center gap-2 text-sm font-medium"
                >
                  <span className={`w-3 h-3 rounded-full ${coin.color}`} />
                  {coin.label}
                </Label>
                <div className="relative">
                  <Input
                    id={`coin-${coin.value}`}
                    type="number"
                    min="0"
                    value={coins[coin.value] || ''}
                    onChange={(e) => handleCoinChange(coin.value, e.target.value)}
                    placeholder="0"
                    className="text-center text-lg font-semibold"
                  />
                </div>
                <div className="text-center text-sm text-slate-500 dark:text-slate-400">
                  = {formatCurrency((coins[coin.value] || 0) * coin.value)}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Total Section */}
      <Card className="shadow-lg border-0 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CurrencyIcon className="w-6 h-6" />
                <span className="text-lg font-medium">Grand Total</span>
              </div>
              <span className="text-3xl sm:text-4xl font-bold">
                {formatCurrency(calculateGrandTotal())}
              </span>
            </div>

            <Separator className="bg-white/20" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-sm">
              <div className="flex flex-wrap gap-4">
                <span>Notes: {formatCurrency(calculateBillsTotal())}</span>
                <span>Coins: {formatCurrency(calculateCoinsTotal())}</span>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleReset}
                className="gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Reset All
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4 sm:p-6 lg:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Calculator className="w-8 h-8 text-primary" />
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 dark:text-slate-100">
              Cash Counter
            </h1>
          </div>
          <p className="text-slate-600 dark:text-slate-400">
            Count cash in multiple currencies or use the calculator
          </p>
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="currency" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="currency" className="text-base">
              <Banknote className="w-4 h-4 mr-2" />
              Currency Counter
            </TabsTrigger>
            <TabsTrigger value="calculator" className="text-base">
              <Calculator className="w-4 h-4 mr-2" />
              Calculator
            </TabsTrigger>
          </TabsList>

          <TabsContent value="currency">
            <CurrencyCounter />
          </TabsContent>

          <TabsContent value="calculator">
            <CalculatorPanel />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
