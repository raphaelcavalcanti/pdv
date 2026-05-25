'use client'

export const dynamic = 'force-dynamic'

import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import { 
  Store, 
  UserCircle, 
  Search, 
  ShoppingCart, 
  ChevronRight, 
  Plus, 
  Minus, 
  Package, 
  Users, 
  BarChart3, 
  CheckCircle2,
  ArrowLeft,
  X,
  QrCode,
  Banknote,
  Trash2,
  Edit2,
  Save,
  Menu,
  Upload,
  Camera,
  History,
  LayoutGrid,
  Lock,
  UserPlus,
  RefreshCw
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { supabase } from '@/lib/supabase'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// --- Auxiliares ---
function ImagePicker({ value, onChange, label }: { value: string | null, onChange: (val: string) => void, label: string }) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        onChange(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider ml-1">{label}</label>
      <div 
        onClick={() => fileInputRef.current?.click()}
        className="relative aspect-video w-full bg-surface-container-low border-2 border-dashed border-outline-variant rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-surface-container transition-all overflow-hidden group"
      >
        {value ? (
          <>
            <img src={value} className="w-full h-full object-cover" alt="Preview" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <Camera className="text-white" />
            </div>
          </>
        ) : (
          <>
            <Upload className="text-outline mb-2" />
            <span className="text-sm text-outline font-medium">Clique para enviar imagem</span>
          </>
        )}
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
          accept="image/*"
        />
      </div>
    </div>
  )
}

// --- Tipos ---

type UserRole = 'admin' | 'comum'

interface User {
  id: string
  authUserId: string
  email: string
  name: string
  role: UserRole
}

interface Item {
  id: string
  name: string
  price: number // Preço de Venda
  purchasePrice?: number // Preço de Compra
  stock: number
  minStock: number // Quantidade mínima para alerta
  category: string
  img: string
}

interface Transaction {
  id: string
  type: 'venda' | 'pagamento'
  amount: number
  profit?: number // Lucro líquido da venda
  date: string
  method?: 'pix' | 'dinheiro'
  status?: 'active' | 'canceled'
  items?: { id: string, name: string, qty: number }[]
  isDebt?: boolean
}

interface Customer {
  id: string
  name: string
  address: string
  ltv: number
  debtBalance: number
  lastPurchase: string
  img: string | null
  transactions: Transaction[]
}

// --- Dados Iniciais ---

const INITIAL_ITEMS: Item[] = [
  
]

const INITIAL_CUSTOMERS: Customer[] = [
  
]

const INITIAL_TRANSACTIONS: Transaction[] = INITIAL_CUSTOMERS.flatMap(c => c.transactions)

// --- Componentes de Apoio ---

function InputField({ label, className, ...props }: any) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider ml-1">{label}</label>
      <input 
        className={cn(
          "h-12 bg-surface-container-low border border-outline-variant rounded-xl px-4 outline-none focus:ring-2 focus:ring-primary transition-all text-on-surface",
          className
        )}
        {...props}
      />
    </div>
  )
}

// --- Login ---

function LoginView({ onLogin }: { onLogin: (user: User) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      setError('Por favor, preencha todos os campos.')
      return
    }

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (authError || !authData?.session?.user) {
      setError('Email ou senha incorretos.')
      return
    }

    const authUser = authData.user
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('id, auth_user_id, email, name, role')
      .eq('auth_user_id', authUser.id)
      .maybeSingle()

    if (profileError) {
      console.error('Profile load error:', profileError)
      setError('Erro ao carregar perfil de usuário.')
      return
    }

    const user: User = profileData ? {
      id: profileData.id,
      authUserId: authUser.id,
      email: profileData.email || authUser.email || '',
      name: profileData.name || authUser.email || '',
      role: profileData.role || 'comum',
    } : {
      id: authUser.id,
      authUserId: authUser.id,
      email: authUser.email || '',
      name: authUser.email || '',
      role: 'comum',
    }

    onLogin(user)
  }

  return (
    <div className="min-h-screen bg-surface-container-lowest flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl border border-outline-variant p-8 md:p-12 space-y-8"
      >
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Store size={32} />
          </div>
          <h1 className="text-3xl font-black text-primary tracking-tight">RPM PDV</h1>
          <p className="text-on-surface-variant font-medium">Gestão de Vendas & Estoque</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-4">
            <InputField 
              label="E-mail"
              type="email"
              placeholder="Digite seu e-mail"
              value={email}
              onChange={(e: any) => setEmail(e.target.value)}
              required
              autoFocus
            />

            <InputField 
              label="Senha"
              type="password"
              placeholder="Digite sua senha"
              value={password}
              onChange={(e: any) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="text-error text-xs font-bold text-center">{error}</p>}

          <button
            type="submit"
            className="w-full h-14 bg-primary text-on-primary rounded-xl font-black uppercase tracking-widest shadow-lg shadow-primary/20 hover:shadow-xl hover:translate-y-[-2px] active:translate-y-[0] transition-all"
          >
            Entrar no Sistema
          </button>
        </form>

        <div className="pt-4 text-center">
          <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-tighter opacity-50">
            Acesso Restrito • 2024
          </p>
        </div>
      </motion.div>
    </div>
  )
}

// --- Aplicação Principal ---

type Tab = 'terminal' | 'products' | 'inventory' | 'customers' | 'reports' | 'checkout' | 'users'
type ModalType = 'item' | 'customer' | 'stock' | 'price_update' | 'min_stock_update' | 'pay_debt' | 'view_history' | 'user' | 'password_change' | 'sales_history'

export default function RPMPDV() {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [activeTab, setActiveTab] = useState<Tab>('terminal')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [items, setItems] = useState<Item[]>(INITIAL_ITEMS)
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS)
  const [allTransactions, setAllTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [supabaseStatus, setSupabaseStatus] = useState<'connected' | 'error' | 'disconnected'>('disconnected')

  useEffect(() => {
    const restoreSession = async () => {
      const { data } = await supabase.auth.getSession()
      const authUser = data.session?.user
      if (!authUser) return

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id, auth_user_id, email, name, role')
        .eq('auth_user_id', authUser.id)
        .maybeSingle()

      if (profileError) {
        console.error('Profile restore error:', profileError)
        return
      }

      setCurrentUser(profileData ? {
        id: profileData.id,
        authUserId: authUser.id,
        email: profileData.email || authUser.email || '',
        name: profileData.name || authUser.email || '',
        role: profileData.role || 'comum',
      } : {
        id: authUser.id,
        authUserId: authUser.id,
        email: authUser.email || '',
        name: authUser.email || '',
        role: 'comum',
      })
    }

    restoreSession()

    const { data: authListener } = supabase.auth.onAuthStateChange((_, session) => {
      if (!session?.user) {
        setCurrentUser(null)
        return
      }

      const authUser = session.user
      ;(async () => {
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('id, auth_user_id, email, name, role')
          .eq('auth_user_id', authUser.id)
          .maybeSingle()

        if (profileError) {
          console.error('Profile restore error:', profileError)
          return
        }

        setCurrentUser(profileData ? {
          id: profileData.id,
          authUserId: authUser.id,
          email: profileData.email || authUser.email || '',
          name: profileData.name || authUser.email || '',
          role: profileData.role || 'comum',
        } : {
          id: authUser.id,
          authUserId: authUser.id,
          email: authUser.email || '',
          name: authUser.email || '',
          role: 'comum',
        })
      })()
    })

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [])

  // Supabase sync
  const syncSupabase = useCallback(async () => {
    const supabaseClient = supabase;
    if (!supabaseClient) {
      console.warn('Supabase not initialized')
      setSupabaseStatus('disconnected')
      return;
    }
    
    try {
      setSupabaseStatus('disconnected') // Reset status while loading
      console.log('Starting Supabase sync...')
      
      // Sync products
      const { data: productsData, error: productsError } = await supabaseClient.from('products').select('*')
      if (productsError) throw productsError
      
      const dbItems: Item[] = (productsData || []).map(d => ({
        id: d.id,
        name: d.name,
        price: Number(d.price),
        purchasePrice: Number(d.purchase_price || 0),
        stock: d.stock_quantity,
        minStock: d.min_stock || 5,
        category: d.category || 'Geral',
        img: d.image_url || 'https://picsum.photos/seed/retail/400'
      }))
      setItems(dbItems)

      // Sync user profiles
      const { data: profilesData, error: profilesError } = await supabaseClient.from('profiles').select('*')
      if (profilesError) throw profilesError
      if (profilesData) setUsers((profilesData as any).map((p: any) => ({
        id: p.id,
        authUserId: p.auth_user_id,
        email: p.email,
        name: p.name,
        role: p.role,
      })))

      // Sync customers
      const { data: customersData, error: customersError } = await supabaseClient.from('customers').select('*')
      if (customersError) throw customersError
      let dbCustomers: Customer[] = (customersData || []).map(c => ({
        id: c.id,
        name: c.name,
        address: c.address || '',
        lastPurchase: c.last_purchase || 'Nunca',
        ltv: Number(c.ltv || 0),
        debtBalance: Number(c.debt_balance || 0),
        img: c.image_url || null,
        transactions: [] 
      }))

      // Sync transactions
      const { data: transData, error: transError } = await supabaseClient.from('transactions').select('*').order('created_at', { ascending: false })
      if (transError) throw transError
      
      const dbTransactions: Transaction[] = (transData || []).map(t => ({
        id: t.id,
        type: t.type as any,
        amount: Number(t.amount),
        profit: Number(t.profit || 0),
        date: new Date(t.created_at).toLocaleDateString('pt-BR'),
        method: t.payment_method as any,
        status: t.status as any,
        isDebt: t.is_debt,
        items: t.items_json
      }))
      setAllTransactions(dbTransactions)

      // Link transactions back to customers
      const finalCustomers = dbCustomers.map(cust => {
        const customerTransactions = dbTransactions.filter(t => {
            const raw = (transData || []).find(td => td.id === t.id);
            return raw?.customer_id === cust.id;
        });
        return { ...cust, transactions: customerTransactions };
      })

      setCustomers(finalCustomers)
      setSupabaseStatus('connected')
      console.log('Supabase sync completed successfully')
    } catch (err) {
      console.error('Supabase sync error details:', err)
      setSupabaseStatus('error')
    }
  }, [])

  useEffect(() => {
    let isMounted = true;
    if (isMounted) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      syncSupabase();
    }
    return () => { isMounted = false; };
  }, [syncSupabase])

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalType, setModalType] = useState<ModalType>('item')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState<any>({})

  // Computed
  const [confirmDelete, setConfirmDelete] = useState<{ id: string, stage: 1 | 2 } | null>(null)
  const [confirmChargeback, setConfirmChargeback] = useState<string | null>(null)
  const [stockError, setStockError] = useState<boolean>(false)

  const cartTotal = useMemo(() => {
    return Object.entries(cart).reduce((acc, [id, qty]) => {
      const item = items.find(i => i.id === id)
      return acc + (item ? item.price * qty : 0)
    }, 0)
  }, [cart, items])

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0)

  // Actions
  const addToCart = (id: string, qty: number = 1) => {
    const item = items.find(i => i.id === id)
    if (!item) return

    const currentQtyInCart = cart[id] || 0
    if (currentQtyInCart + qty > item.stock) {
      setStockError(true)
      return
    }

    setCart(prev => {
      const newQty = (prev[id] || 0) + qty
      if (newQty <= 0) {
        const next = { ...prev }
        delete next[id]
        return next
      }
      return { ...prev, [id]: newQty }
    })
  }

  const removeFromCart = (id: string) => {
    setCart(prev => {
      const next = { ...prev }
      delete next[id]
      return next
    })
  }

  const handleCRUD = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) {
      alert('Sistema desconectado do banco de dados. Verifique as configurações.')
      return
    }

    try {
      if (modalType === 'item') {
        const existingItem = items.find(i => i.id === editingId)
        const newItemData: any = {
          name: formData.name,
          price: parseFloat(formData.price) || (existingItem?.price || 0),
          purchase_price: parseFloat(formData.purchasePrice) || (existingItem?.purchasePrice || 0),
          stock_quantity: existingItem?.stock || 0,
          min_stock: parseInt(formData.minStock) || (existingItem?.minStock || 5),
          category: formData.category || 'Geral',
          image_url: formData.img || 'https://picsum.photos/seed/retail/400'
        }

        if (editingId) {
          const { error } = await supabase.from('products').update(newItemData).eq('id', editingId)
          if (error) throw error
          setItems(prev => prev.map(i => i.id === editingId ? { 
            ...i, 
            name: newItemData.name, 
            price: newItemData.price, 
            purchasePrice: newItemData.purchase_price, 
            stock: newItemData.stock_quantity, 
            minStock: newItemData.min_stock, 
            img: newItemData.image_url, 
            category: newItemData.category 
          } : i))
        } else {
          const { data, error } = await supabase.from('products').insert([newItemData]).select()
          if (error) throw error
          if (data && data[0]) {
            const created: Item = {
              id: data[0].id,
              name: data[0].name,
              price: Number(data[0].price),
              purchasePrice: Number(data[0].purchase_price),
              stock: data[0].stock_quantity,
              minStock: data[0].min_stock,
              category: data[0].category || 'Geral',
              img: data[0].image_url
            }
            setItems(prev => [created, ...prev])
          }
        }
      } else if (modalType === 'customer') {
        const existing = customers.find(c => c.id === editingId)
        const newCustomerData = {
          name: formData.name,
          address: formData.address || '',
          ltv: parseFloat(formData.ltv) || 0,
          debt_balance: existing?.debtBalance || 0,
          image_url: formData.img || null,
          last_purchase: formData.lastPurchase || 'Novo'
        }

        if (editingId) {
          const { error } = await supabase.from('customers').update(newCustomerData).eq('id', editingId)
          if (error) throw error
          setCustomers(prev => prev.map(c => c.id === editingId ? { 
            ...c, 
            name: newCustomerData.name, 
            address: newCustomerData.address, 
            ltv: newCustomerData.ltv, 
            debtBalance: newCustomerData.debt_balance, 
            img: newCustomerData.image_url, 
            lastPurchase: newCustomerData.last_purchase 
          } : c))
        } else {
          const { data, error } = await supabase.from('customers').insert([newCustomerData]).select()
          if (error) throw error
          if (data && data[0]) {
            const created: Customer = {
              id: data[0].id,
              name: data[0].name,
              address: data[0].address,
              ltv: Number(data[0].ltv),
              debtBalance: Number(data[0].debt_balance),
              lastPurchase: data[0].last_purchase,
              img: data[0].image_url,
              transactions: []
            }
            setCustomers(prev => [created, ...prev])
          }
        }
      } else if (modalType === 'pay_debt') {
        const amount = parseFloat(formData.paymentAmount) || 0
        const method = formData.paymentMethod || 'pix'
        const customer = customers.find(c => c.id === editingId)
        if (amount <= 0 || !customer) return

        const newTransactionData = {
          type: 'pagamento',
          amount: amount,
          payment_method: method,
          customer_id: editingId,
          status: 'active'
        }

        const { data: tData, error: tErr } = await supabase.from('transactions').insert([newTransactionData]).select()
        if (tErr) throw tErr

        const newDebtBalance = Math.max(0, customer.debtBalance - amount)
        const { error: custErr } = await supabase.from('customers').update({ debt_balance: newDebtBalance }).eq('id', editingId)
        if (custErr) throw custErr

        const newTransaction: Transaction = {
          id: tData[0].id,
          type: 'pagamento',
          amount: amount,
          date: new Date().toLocaleDateString('pt-BR'),
          method: method,
          status: 'active'
        }

        setAllTransactions(prev => [newTransaction, ...prev])
        setCustomers(prev => prev.map(c => c.id === editingId ? { ...c, debtBalance: newDebtBalance, transactions: [newTransaction, ...c.transactions] } : c))
      } else if (modalType === 'stock') {
        const addQty = parseInt(formData.addQty) || 0
        const purchasePrice = parseFloat(formData.purchasePrice) || 0
        const item = items.find(i => i.id === editingId)
        if (!item) return;

        const newStock = item.stock + addQty
        const { error } = await supabase.from('products').update({ stock_quantity: newStock, purchase_price: purchasePrice }).eq('id', editingId)
        if (error) throw error

        setItems(prev => prev.map(i => i.id === editingId ? { ...i, stock: newStock, purchasePrice } : i))
      } else if (modalType === 'price_update') {
        const newSalePrice = parseFloat(formData.price) || 0
        const { error } = await supabase.from('products').update({ price: newSalePrice }).eq('id', editingId)
        if (error) throw error
        setItems(prev => prev.map(i => i.id === editingId ? { ...i, price: newSalePrice } : i))
      } else if (modalType === 'min_stock_update') {
        const newMin = parseInt(formData.minStock) || 0
        const { error } = await supabase.from('products').update({ min_stock: newMin }).eq('id', editingId)
        if (error) throw error
        setItems(prev => prev.map(i => i.id === editingId ? { ...i, minStock: newMin } : i))
      } else if (modalType === 'user') {
        const newUser = {
          auth_user_id: formData.authUserId || null,
          email: formData.email,
          name: formData.name,
          role: formData.role || 'comum',
        }

        if (editingId) {
          const { error } = await supabase.from('profiles').update(newUser).eq('id', editingId)
          if (error) throw error
          setUsers(prev => prev.map(u => u.id === editingId ? {
            ...u,
            authUserId: newUser.auth_user_id || u.authUserId,
            email: newUser.email,
            name: newUser.name,
            role: newUser.role,
          } : u))
          if (currentUser?.id === editingId) {
            setCurrentUser(prev => prev ? { ...prev, email: newUser.email, name: newUser.name, role: newUser.role } : prev)
          }
        } else {
          const { data, error } = await supabase.from('profiles').insert([newUser]).select()
          if (error) throw error
          if (data && data[0]) {
            const createdProfile = data[0] as any
            setUsers(prev => [...prev, {
              id: createdProfile.id,
              authUserId: createdProfile.auth_user_id,
              email: createdProfile.email,
              name: createdProfile.name,
              role: createdProfile.role,
            }])
          }
        }
      } else if (modalType === 'password_change') {
        const { newPassword, confirmPassword } = formData
        if (!newPassword || newPassword.length < 4) { alert('A senha deve ter pelo menos 4 caracteres!'); return; }
        if (newPassword !== confirmPassword) { alert('As senhas não coincidem!'); return; }
        
        const { error } = await supabase.auth.updateUser({ password: newPassword })
        if (error) throw error

        alert('Senha alterada com sucesso!')
      }
      setIsModalOpen(false)
      setEditingId(null)
    } catch (error: any) {
      console.error('Operation error:', error)
      alert(`Erro na operação: ${error.message || 'Erro desconhecido'}`)
    }
  }

  const cancelSale = async (transactionId: string) => {
    if (currentUser?.role !== 'admin') {
      alert('Acesso negado: apenas administradores podem cancelar vendas.')
      return
    }
    if (!supabase) return;

    const transaction = allTransactions.find(t => t.id === transactionId)
    if (!transaction || transaction.status === 'canceled') return

    const { error: cancelErr } = await supabase.from('transactions').update({ status: 'canceled' }).eq('id', transactionId)
    if (cancelErr) { alert('Erro ao cancelar venda no banco'); return; }

    // 1. Marcar como cancelada no estado global
    setAllTransactions(prev => prev.map(t => 
      t.id === transactionId ? { ...t, status: 'canceled' } : t
    ))

    // 2. Devolver estoque
    if (transaction.items) {
      for (const soldItem of transaction.items) {
        const item = items.find(i => i.id === soldItem.id);
        if (item) {
          const newStock = item.stock + soldItem.qty;
          await supabase.from('products').update({ stock_quantity: newStock }).eq('id', item.id);
        }
      }
      setItems(prev => prev.map(item => {
        const soldItem = transaction.items?.find(si => si.id === item.id)
        if (soldItem) {
          return { ...item, stock: item.stock + soldItem.qty }
        }
        return item
      }))
    }

    // 3. Atualizar LTV e Dívida do cliente se existir
    const customer = customers.find(c => c.transactions.some(t => t.id === transactionId))
    if (customer) {
      let newLtv = customer.ltv
      let newDebtBalance = customer.debtBalance
      const amount = transaction.amount || 0

      if (transaction.type === 'venda') {
        newLtv = Math.max(0, customer.ltv - amount)
        if (transaction.isDebt) {
          newDebtBalance = Math.max(0, customer.debtBalance - amount)
        }
      } else if (transaction.type === 'pagamento') {
        newDebtBalance = customer.debtBalance + amount
      }

      await supabase.from('customers').update({ ltv: newLtv, debt_balance: newDebtBalance }).eq('id', customer.id)

      setCustomers(prev => prev.map(c => {
        if (c.id === customer.id) {
          return {
            ...c,
            ltv: newLtv,
            debtBalance: newDebtBalance,
            transactions: c.transactions.map(t => 
              t.id === transactionId ? { ...t, status: 'canceled' } : t
            )
          }
        }
        return c
      }))
    }

    setConfirmChargeback(null)
  }

  const startDelete = (id: string) => {
    if (currentUser?.role !== 'admin') {
      alert('Acesso negado: apenas administradores podem excluir registros.')
      return
    }
    
    // Check if it's a product
    const item = items.find(i => i.id === id)
    if (item) {
      setConfirmDelete({ id, stage: 1 })
    } else {
      // It's a customer or user
      const isCustomer = customers.some(c => c.id === id)
      const label = isCustomer ? 'cliente' : 'usuário'
      if (window.confirm(`Deseja realmente excluir este ${label}?`)) {
        executeDelete(id)
      }
    }
  }

  const confirmDeleteAction = () => {
    if (!confirmDelete) return
    const item = items.find(i => i.id === confirmDelete.id)
    
    if (item && confirmDelete.stage === 1 && item.stock > 0) {
      setConfirmDelete({ id: confirmDelete.id, stage: 2 })
    } else {
      executeDelete(confirmDelete.id)
    }
  }

  const executeDelete = async (id: string) => {
    if (currentUser?.role !== 'admin' || !supabase) return
    
    if (items.some(i => i.id === id)) {
      const { error } = await supabase.from('products').delete().eq('id', id)
      if (error) { alert('Erro ao excluir produto'); return; }
    } else if (customers.some(c => c.id === id)) {
      const { error } = await supabase.from('customers').delete().eq('id', id)
      if (error) { alert('Erro ao excluir cliente'); return; }
    } else if (users.some(u => u.id === id)) {
      const { error } = await supabase.from('profiles').delete().eq('id', id)
      if (error) { alert('Erro ao excluir usuário'); return; }
    }

    setItems(prev => prev.filter(i => i.id !== id))
    setCustomers(prev => prev.filter(c => c.id !== id))
    setUsers(prev => prev.filter(u => u.id !== id))
    setCart(prev => {
      const n = { ...prev }
      delete n[id]
      return n
    })
    setConfirmDelete(null)
    setIsModalOpen(false)
  }

  const openAddModal = (type: ModalType) => {
    setModalType(type)
    setEditingId(null)
    setFormData({})
    setIsModalOpen(true)
  }

  const openEditModal = (type: ModalType, data: any) => {
    setModalType(type)
    setEditingId(data.id)
    if (type === 'stock') {
      setFormData({ ...data, addQty: 0, purchasePrice: data.purchasePrice || 0 })
    } else if (type === 'price_update') {
      setFormData(data)
    } else if (type === 'min_stock_update') {
      setFormData(data)
    } else {
      setFormData(data)
    }
    setIsModalOpen(true)
  }

  if (!currentUser) {
    return <LoginView onLogin={setCurrentUser} />
  }

  const renderTab = () => {
    switch (activeTab) {
      case 'terminal': return (
        <TerminalView 
          items={items} 
          onAdd={(id: string) => addToCart(id)} 
          onUpdateQty={addToCart}
          onRemove={removeFromCart}
          cart={cart} 
          onShowHistory={() => {
            setModalType('sales_history')
            setIsModalOpen(true)
          }}
        />
      )
      case 'products': return (
        <ProductsView 
          items={items} 
          userRole={currentUser.role}
          onAdd={() => openAddModal('item')} 
          onEdit={(item: any) => openEditModal('item', item)} 
          onDelete={(id: string) => setConfirmDelete({ id, stage: 1 })}
          onAddToCart={(id: string) => {
            addToCart(id)
            setActiveTab('terminal')
          }}
        />
      )
      case 'inventory': return (
        <InventoryView 
          items={items} 
          onUpdateStock={(item: any) => openEditModal('stock', item)} 
          onUpdatePrice={(item: any) => openEditModal('price_update', item)}
          onUpdateMinStock={(item: any) => openEditModal('min_stock_update', item)}
        />
      )
      case 'customers': return (
        <CustomersView 
          customers={customers} 
          userRole={currentUser.role}
          onAdd={() => openAddModal('customer')} 
          onEdit={(c: any) => openEditModal('customer', c)} 
          onPay={(c: any) => openEditModal('pay_debt', c)}
          onViewHistory={(c: any) => openEditModal('view_history', c)}
          onDelete={(id: string) => setConfirmDelete({ id, stage: 1 })}
        />
      )
      case 'reports': return <ReportsView items={items} customers={customers} transactions={allTransactions} />
      case 'users': return (
        <UsersView 
          users={users} 
          currentUser={currentUser}
          onAdd={() => openAddModal('user')} 
          onEdit={(u: any) => openEditModal('user', u)} 
          onDelete={executeDelete}
        />
      )
      case 'checkout': return (
        <CheckoutView 
          cart={cart} 
          total={cartTotal} 
          items={items} 
          customers={customers}
          setTab={setActiveTab} 
          onFinish={async (customerId?: string, chargeToAccount?: boolean) => {
            if (!supabase) {
              alert('Erro: Sistema sem conexão com o banco de dados.')
              return
            }

            try {
              // Validar estoque antes de finalizar
              const insufficientItems = Object.entries(cart).filter(([id, qty]) => {
                const item = items.find(i => i.id === id)
                return !item || item.stock < qty
              })

              if (insufficientItems.length > 0) {
                setStockError(true)
                return
              }

              // Calcula lucro total da venda
              const saleProfit = Object.entries(cart).reduce((acc, [id, qty]) => {
                const item = items.find(i => i.id === id)
                if (!item) return acc
                const itemProfit = (item.price - (item.purchasePrice || 0)) * qty
                return acc + itemProfit
              }, 0)

              const transactionItems = Object.entries(cart).map(([id, qty]) => {
                const item = items.find(i => i.id === id)
                return { id, name: item?.name || 'Item Desconhecido', qty }
              })

              const newTransactionData = {
                type: 'venda',
                amount: cartTotal,
                profit: saleProfit,
                payment_method: chargeToAccount ? null : 'pix',
                status: 'active',
                is_debt: !!chargeToAccount,
                customer_id: customerId || null,
                items_json: transactionItems
              }

              const { data: tData, error: tErr } = await supabase.from('transactions').insert([newTransactionData]).select()
              if (tErr) throw tErr

              const newTransaction: Transaction = {
                id: tData[0].id,
                type: 'venda',
                amount: cartTotal,
                profit: saleProfit,
                date: new Date().toLocaleDateString('pt-BR'),
                status: 'active',
                isDebt: !!chargeToAccount,
                items: transactionItems
              }

              // Registra a transação globalmente
              setAllTransactions(prev => [newTransaction, ...prev])

              // Atualiza estoque após venda
              for (const itemInCart of Object.entries(cart)) {
                const [id, qty] = itemInCart;
                const item = items.find(i => i.id === id);
                if (item) {
                  const newStock = Math.max(0, item.stock - qty);
                  const { error: stockErr } = await supabase.from('products').update({ stock_quantity: newStock }).eq('id', id);
                  if (stockErr) console.warn(`Falha ao subtrair estoque do item ${id}:`, stockErr);
                }
              }

              setItems(prev => prev.map(item => {
                if (cart[item.id]) {
                  return { ...item, stock: Math.max(0, item.stock - cart[item.id]) }
                }
                return item
              }))
              
              // Atualiza dados do cliente se selecionado
              if (customerId) {
                const customer = customers.find(c => c.id === customerId)
                if (customer) {
                  const newLtv = customer.ltv + cartTotal
                  const newDebtBalance = chargeToAccount ? customer.debtBalance + cartTotal : customer.debtBalance
                  const { error: custErr } = await supabase.from('customers').update({ ltv: newLtv, debt_balance: newDebtBalance, last_purchase: 'Hoje' }).eq('id', customerId)
                  if (custErr) throw custErr

                  setCustomers(prev => prev.map(c => {
                    if (c.id === customerId) {
                      return {
                        ...c,
                        ltv: newLtv,
                        debtBalance: newDebtBalance,
                        lastPurchase: 'Hoje',
                        transactions: [newTransaction, ...c.transactions]
                      }
                    }
                    return c
                  }))
                }
              }

              alert(chargeToAccount ? 'Venda registrada na conta do cliente!' : 'Venda Processada!')
              setCart({})
              setActiveTab('terminal')
            } catch (error: any) {
              console.error('Finalize sale error:', error)
              alert(`Erro ao finalizar venda: ${error.message || 'Erro desconhecido'}`)
            }
          }}
        />
      )
      default: return null
    }
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col md:flex-row font-sans overflow-x-hidden">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-outline-variant h-screen sticky top-0 z-50">
        <div className="p-6 flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <Store className="text-primary w-8 h-8" />
            <h1 className="text-xl font-bold text-primary">RPM PDV</h1>
          </div>
          <div className="flex items-center gap-2 mt-2 px-3 py-1 rounded-full bg-surface-container border border-outline-variant w-fit">
            <div className={cn(
              "w-2 h-2 rounded-full",
              supabaseStatus === 'connected' ? "bg-secondary" : 
              supabaseStatus === 'error' ? "bg-error" : "bg-outline"
            )} />
            <span className="text-[10px] font-black uppercase text-on-surface-variant flex items-center gap-1">
              DB: {supabaseStatus}
              <button 
                onClick={(e) => { e.stopPropagation(); syncSupabase(); }}
                className="hover:text-primary transition-colors ml-1"
                title="Recarregar do Banco"
              >
                <RefreshCw size={10} className={cn(supabaseStatus === 'disconnected' && "animate-spin")} />
              </button>
            </span>
          </div>
        </div>
        <div className="px-6 mb-4 space-y-2">
          <div className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border",
            supabaseStatus === 'connected' ? "bg-secondary/10 text-secondary border-secondary/20" : 
            supabaseStatus === 'error' ? "bg-error/10 text-error border-error/20" : 
            "bg-surface-container-high text-on-surface-variant border-outline-variant"
          )}>
            <div className={cn("w-2 h-2 rounded-full", supabaseStatus === 'connected' ? "bg-secondary animate-pulse" : supabaseStatus === 'error' ? "bg-error" : "bg-outline")} />
            Supabase: {supabaseStatus === 'connected' ? 'Sincronizado' : supabaseStatus === 'error' ? 'Erro de Conexão' : 'Desconectado'}
          </div>
          <button 
            onClick={() => syncSupabase()}
            className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider text-secondary border border-secondary/30 hover:bg-secondary/10 transition-all active:scale-95"
          >
            <RefreshCw size={12} className={cn(supabaseStatus === 'disconnected' && "animate-spin")} /> Sincronizar
          </button>
        </div>
        <nav className="flex-grow px-4 space-y-2 mt-4">
          <NavBtnDesktop active={activeTab === 'terminal'} onClick={() => setActiveTab('terminal')} icon={<Store />} label="Ponto de Venda" />
          <NavBtnDesktop active={activeTab === 'products'} onClick={() => setActiveTab('products')} icon={<LayoutGrid />} label="Produtos" />
          <NavBtnDesktop active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} icon={<Package />} label="Estoque" />
          <NavBtnDesktop active={activeTab === 'customers'} onClick={() => setActiveTab('customers')} icon={<Users />} label="Clientes" />
          <NavBtnDesktop active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} icon={<BarChart3 />} label="Relatórios" />
          {currentUser.role === 'admin' && (
            <NavBtnDesktop active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon={<UserCircle />} label="Usuários" />
          )}
        </nav>
        <div className="p-4 border-t border-outline-variant">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
            <div className="w-10 h-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center font-black">
              {currentUser.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-grow">
              <p className="text-sm font-black truncate text-primary">{currentUser.name}</p>
              <p className="text-[10px] font-bold text-on-surface-variant uppercase">{currentUser.role === 'admin' ? 'Administrador' : 'Operador Comum'}</p>
            </div>
          </div>
          <button 
            onClick={() => openEditModal('password_change', {})}
            className="w-full mt-2 h-10 flex items-center gap-2 px-3 text-secondary font-bold text-xs hover:bg-secondary/10 rounded-lg transition-colors"
          >
            <Lock size={16} /> Alterar Senha
          </button>
          <button 
            onClick={() => setCurrentUser(null)}
            className="w-full mt-2 h-10 flex items-center gap-2 px-3 text-error font-bold text-xs hover:bg-error/10 rounded-lg transition-colors"
          >
            <ArrowLeft size={16} /> Sair do Sistema
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-[150] flex md:hidden">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }} 
              animate={{ x: 0 }} 
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-4/5 max-w-[300px] bg-white h-full flex flex-col shadow-2xl border-r border-outline-variant"
            >
              <div className="p-6 flex items-center justify-between border-b border-outline-variant">
                <div className="flex items-center gap-3">
                  <Store className="text-primary w-8 h-8" />
                  <h1 className="text-xl font-black text-primary tracking-tighter">RPM PDV</h1>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-on-surface-variant hover:bg-surface-container rounded-full">
                  <X />
                </button>
              </div>

              <nav className="flex-grow p-4 space-y-1 overflow-y-auto">
                <NavBtnMobile active={activeTab === 'terminal'} onClick={() => { setActiveTab('terminal'); setIsMobileMenuOpen(false); }} icon={<Store />} label="Ponto de Venda" />
                <NavBtnMobile active={activeTab === 'products'} onClick={() => { setActiveTab('products'); setIsMobileMenuOpen(false); }} icon={<LayoutGrid />} label="Produtos" />
                <NavBtnMobile active={activeTab === 'inventory'} onClick={() => { setActiveTab('inventory'); setIsMobileMenuOpen(false); }} icon={<Package />} label="Estoque" />
                <NavBtnMobile active={activeTab === 'customers'} onClick={() => { setActiveTab('customers'); setIsMobileMenuOpen(false); }} icon={<Users />} label="Clientes" />
                <NavBtnMobile active={activeTab === 'reports'} onClick={() => { setActiveTab('reports'); setIsMobileMenuOpen(false); }} icon={<BarChart3 />} label="Relatórios" />
                {currentUser.role === 'admin' && (
                  <NavBtnMobile active={activeTab === 'users'} onClick={() => { setActiveTab('users'); setIsMobileMenuOpen(false); }} icon={<UserCircle />} label="Usuários" />
                )}
              </nav>

              <div className="p-4 border-t border-outline-variant bg-surface-container-lowest">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
                  <div className="w-10 h-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center font-black">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-grow">
                    <p className="text-sm font-black truncate text-primary">{currentUser.name}</p>
                    <p className="text-[10px] font-bold text-on-surface-variant uppercase">{currentUser.role === 'admin' ? 'Administrador' : 'Operador'}</p>
                  </div>
                </div>
                <button 
                  onClick={() => { openEditModal('password_change', {}); setIsMobileMenuOpen(false); }}
                  className="w-full mt-2 h-10 flex items-center gap-2 px-3 text-secondary font-bold text-xs hover:bg-secondary/10 rounded-lg transition-colors"
                >
                  <Lock size={16} /> Alterar Senha
                </button>
                <button 
                  onClick={() => setCurrentUser(null)}
                  className="w-full mt-2 h-10 flex items-center gap-2 px-3 text-error font-bold text-xs hover:bg-error/10 rounded-lg transition-colors"
                >
                  <ArrowLeft size={16} /> Sair do Sistema
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex-grow flex flex-col min-w-0">
        {/* Header - Mobile */}
        <header className="md:hidden fixed top-0 left-0 w-full z-50 bg-white border-b border-outline-variant px-margin-screen h-touch-target-large flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-3">
            <Store className="text-primary w-6 h-6" />
            <h1 className="text-xl font-bold text-primary tracking-tight">RPM PDV</h1>
          </div>
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center"
          >
            <Menu size={24} />
          </button>
        </header>

        {/* Viewport */}
        <main className={cn(
          "flex-grow pt-24 pb-48 px-margin-screen md:px-10 md:pt-10 max-w-7xl mx-auto w-full",
          activeTab === 'checkout' && "max-w-4xl"
        )}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderTab()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Cart Bar - Mobile */}
      {activeTab === 'terminal' && cartCount > 0 && (
        <motion.div initial={{ y: 100 }} animate={{ y: 0 }} className="fixed bottom-6 left-1/2 -translate-x-1/2 md:translate-x-0 md:bottom-24 md:right-10 md:w-auto md:left-auto w-[90%] z-40 bg-white border-2 border-primary shadow-2xl rounded-3xl py-4 px-6">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-black text-on-surface-variant uppercase">Carrinho: {cartCount} itens</p>
              <p className="text-xl font-black text-primary">R$ {cartTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
            <button onClick={() => setActiveTab('checkout')} className="h-12 px-8 bg-primary text-on-primary rounded-xl font-black flex items-center gap-2 shadow-sm animate-pulse">
              FINALIZAR <ChevronRight size={20} />
            </button>
          </div>
        </motion.div>
      )}

      {/* CRUD Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              className="bg-white w-full max-w-lg rounded-t-[32px] sm:rounded-2xl p-6 overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-primary">
                  {modalType === 'password_change' ? 'Alterar Senha' : 
                   (modalType === 'sales_history' || modalType === 'view_history' || (modalType === 'customer' && !editingId)) ? 'Histórico de venda' :
                   modalType === 'user' ? (editingId ? 'Editar Usuário' : 'Novo Usuário') :
                   (editingId ? 'Editar' : 'Adicionar') + ' ' + (modalType === 'item' ? 'Item' : 'Cliente')}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-surface-container rounded-full"><X /></button>
              </div>

              <form onSubmit={handleCRUD} className="space-y-5">
                {modalType === 'stock' ? (
                  <>
                    <h4 className="font-bold text-lg text-primary">{formData.name}</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <InputField 
                        label="Quantidade Entrada" 
                        type="number" 
                        value={formData.addQty || ''} 
                        onChange={(e: any) => setFormData({...formData, addQty: e.target.value})} 
                        required 
                        placeholder="Ex: 10"
                      />
                      <InputField 
                        label="Preço de Compra (R$)" 
                        type="number" 
                        step="0.01" 
                        value={formData.purchasePrice || ''} 
                        onChange={(e: any) => setFormData({...formData, purchasePrice: e.target.value})} 
                        required 
                        placeholder="Custo"
                      />
                    </div>
                  </>
                ) : modalType === 'price_update' ? (
                  <>
                    <h4 className="font-bold text-lg text-primary">{formData.name}</h4>
                    <InputField 
                      label="Novo Preço de Venda (R$)" 
                      type="number" 
                      step="0.01" 
                      value={formData.price || ''} 
                      onChange={(e: any) => setFormData({...formData, price: e.target.value})} 
                      required 
                      placeholder="Valor Final"
                    />
                  </>
                ) : modalType === 'min_stock_update' ? (
                  <>
                    <h4 className="font-bold text-lg text-primary">{formData.name}</h4>
                    <InputField 
                      label="Estoque Mínimo para Alerta" 
                      type="number" 
                      value={formData.minStock || ''} 
                      onChange={(e: any) => setFormData({...formData, minStock: e.target.value})} 
                      required 
                      placeholder="Ex: 5"
                    />
                  </>
                ) : modalType === 'pay_debt' ? (
                  <div className="space-y-6">
                    <div className="text-center">
                      <p className="text-sm text-on-surface-variant font-medium">Você está recebendo pagamento de:</p>
                      <h4 className="text-2xl font-black text-primary">{formData.name}</h4>
                      <div className="mt-2 text-error font-bold flex items-center justify-center gap-1.5 bg-error/10 py-2 rounded-xl">
                        Dívida Total: R$ {formData.debtBalance?.toFixed(2)}
                      </div>
                    </div>

                    <InputField 
                      label="VALOR DO PAGAMENTO (R$)" 
                      type="number" 
                      step="0.01" 
                      value={formData.paymentAmount || ''} 
                      onChange={(e: any) => setFormData({...formData, paymentAmount: e.target.value})} 
                      required 
                      autoFocus
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        type="button"
                        onClick={() => setFormData({...formData, paymentMethod: 'pix'})}
                        className={cn(
                          "h-20 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all",
                          (formData.paymentMethod || 'pix') === 'pix' ? "border-secondary bg-secondary/5 text-secondary" : "border-outline-variant hover:bg-surface-container"
                        )}
                      >
                        <QrCode size={24} /> <span className="text-xs font-bold uppercase">Pix</span>
                      </button>
                      <button 
                        type="button"
                        onClick={() => setFormData({...formData, paymentMethod: 'dinheiro'})}
                        className={cn(
                          "h-20 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all",
                          formData.paymentMethod === 'dinheiro' ? "border-secondary bg-secondary/5 text-secondary" : "border-outline-variant hover:bg-surface-container"
                        )}
                      >
                        <Banknote size={24} /> <span className="text-xs font-bold uppercase">Dinheiro</span>
                      </button>
                    </div>
                  </div>
                ) : modalType === 'view_history' ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xl font-bold text-primary">{formData.name}</h4>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-on-surface-variant uppercase">LTV Total</p>
                        <p className="font-black text-secondary">R$ {formData.ltv?.toFixed(2)}</p>
                      </div>
                    </div>

                    <div className="flex gap-2 p-1 bg-surface-container-low border border-outline-variant rounded-xl overflow-x-auto no-scrollbar">
                      {['todos', 'venda', 'pagamento'].map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setFormData({...formData, filter: f})}
                          className={cn(
                            "px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap",
                            (formData.filter || 'todos') === f ? "bg-primary text-on-primary shadow-md" : "text-on-surface-variant hover:bg-surface-container"
                          )}
                        >
                          {f.toUpperCase()}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                      {formData.transactions
                        ?.filter((t: any) => (formData.filter || 'todos') === 'todos' || t.type === formData.filter)
                        .map((t: any) => (
                          <div key={t.id} className="p-3 bg-surface-container rounded-2xl border border-outline-variant/30 flex justify-between items-center group hover:bg-surface-container-high transition-colors">
                            <div className="flex items-center gap-3">
                              <div className={cn(
                                "w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-transform group-hover:scale-110",
                                t.type === 'venda' ? "bg-error/10 text-error" : "bg-secondary/10 text-secondary"
                              )}>
                                {t.type === 'venda' ? <ShoppingCart size={20} /> : <Banknote size={20} />}
                              </div>
                              <div>
                                <p className="font-bold text-sm">{t.type === 'venda' ? 'Compra Realizada' : 'Pagamento Efetuado'}</p>
                                <p className="text-[10px] text-on-surface-variant font-medium">{t.date} {t.method && `• ${t.method.toUpperCase()}`}</p>
                              </div>
                            </div>
                            <p className={cn(
                              "font-black text-sm",
                              t.type === 'venda' ? "text-error" : "text-secondary"
                            )}>
                              {t.type === 'venda' ? '-' : '+'} R$ {t.amount.toFixed(2)}
                            </p>
                          </div>
                        ))}
                      {(!formData.transactions || formData.transactions.length === 0) && (
                        <div className="text-center py-12 px-6 border-2 border-dashed border-outline-variant rounded-3xl opacity-50">
                          <History size={32} className="mx-auto mb-2" />
                          <p className="text-sm font-medium">Nenhuma transação encontrada</p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : modalType === 'user' ? (
                  <div className="space-y-4">
                    <InputField 
                      label="Nome Completo" 
                      value={formData.name || ''} 
                      onChange={(e: any) => setFormData({...formData, name: e.target.value})} 
                      required 
                    />
                    <InputField 
                      label="E-mail" 
                      type="email"
                      value={formData.email || ''} 
                      onChange={(e: any) => setFormData({...formData, email: e.target.value})} 
                      required 
                    />
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider ml-1">Nível de Acesso</label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setFormData({...formData, role: 'comum'})}
                          className={cn(
                            "h-14 rounded-xl border-2 font-bold transition-all flex flex-col items-center justify-center gap-1",
                            (formData.role || 'comum') === 'comum' ? "border-primary bg-primary/5 text-primary" : "border-outline-variant text-on-surface-variant hover:bg-surface-container"
                          )}
                        >
                          <Users size={18} />
                          <span className="text-[10px]">COMUM</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({...formData, role: 'admin'})}
                          className={cn(
                            "h-14 rounded-xl border-2 font-bold transition-all flex flex-col items-center justify-center gap-1",
                            formData.role === 'admin' ? "border-secondary bg-secondary/5 text-secondary" : "border-outline-variant text-on-surface-variant hover:bg-surface-container"
                          )}
                        >
                          <UserCircle size={18} />
                          <span className="text-[10px]">ADMIN</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : modalType === 'password_change' ? (
                  <div className="space-y-4">
                    <InputField 
                      label="Nova Senha" 
                      type="password"
                      value={formData.newPassword || ''} 
                      onChange={(e: any) => setFormData({...formData, newPassword: e.target.value})} 
                      required 
                      placeholder="Mínimo 4 caracteres"
                    />
                    <InputField 
                      label="Confirme a Nova Senha" 
                      type="password"
                      value={formData.confirmPassword || ''} 
                      onChange={(e: any) => setFormData({...formData, confirmPassword: e.target.value})} 
                      required 
                    />
                  </div>
                ) : modalType === 'sales_history' ? (
                  <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                    {allTransactions.filter(t => t.type === 'venda').length === 0 ? (
                      <div className="text-center py-10 opacity-50 font-bold">Nenhuma venda realizada ainda.</div>
                    ) : (
                      allTransactions.filter(t => t.type === 'venda').map((trans) => (
                        <div key={trans.id} className={cn(
                          "bg-surface-container-lowest border border-outline-variant rounded-2xl p-4 space-y-3",
                          trans.status === 'canceled' && "opacity-60 grayscale"
                        )}>
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-black text-on-surface-variant uppercase tracking-widest">{trans.date}</span>
                                {trans.status === 'canceled' && (
                                  <span className="bg-error/10 text-error text-[10px] font-black px-2 py-0.5 rounded uppercase">Cancelada</span>
                                )}
                              </div>
                              <p className="text-lg font-black text-primary">R$ {trans.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                            </div>
                            {currentUser.role === 'admin' && (
                              <button 
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (trans.status !== 'canceled') {
                                    setConfirmChargeback(trans.id);
                                  }
                                }}
                                disabled={trans.status === 'canceled'}
                                className={cn(
                                  "p-2 rounded-lg transition-all active:scale-95 flex items-center gap-1 text-[10px] font-black uppercase cursor-pointer",
                                  trans.status === 'canceled' 
                                    ? "bg-outline-variant/30 text-on-surface-variant cursor-not-allowed" 
                                    : "bg-error/10 text-error hover:bg-error hover:text-white"
                                )}
                              >
                                {trans.status === 'canceled' ? (
                                  <>Cancelada</>
                                ) : (
                                  <>
                                    <Trash2 size={14} /> Estornar
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                          
                          <div className="space-y-1">
                            {trans.items?.map((it, idx) => (
                              <div key={idx} className="flex justify-between text-[11px] font-bold text-on-surface-variant">
                                <span>{it.qty}x {it.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                ) : (
                  <>
                    <InputField 
                      label={modalType === 'item' ? "NOME DO PRODUTO" : "Nome Completo"} 
                      value={formData.name || ''} 
                      onChange={(e: any) => setFormData({...formData, name: e.target.value})} 
                      required 
                    />

                    {modalType === 'item' ? (
                      <div className="grid grid-cols-2 gap-4">
                        <InputField 
                          label="Preço de Venda" 
                          type="number" 
                          step="0.01"
                          value={formData.price || ''} 
                          onChange={(e: any) => setFormData({...formData, price: e.target.value})} 
                        />
                        <InputField 
                          label="Estoque Mínimo" 
                          type="number" 
                          value={formData.minStock || ''} 
                          onChange={(e: any) => setFormData({...formData, minStock: e.target.value})} 
                        />
                        <InputField 
                          label="Categoria" 
                          value={formData.category || ''} 
                          onChange={(e: any) => setFormData({...formData, category: e.target.value})} 
                        />
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <InputField 
                          label="Endereço Completo" 
                          value={formData.address || ''} 
                          onChange={(e: any) => setFormData({...formData, address: e.target.value})} 
                        />
                        <InputField 
                          label="LTV (Valor Total Gasto)" 
                          type="number" 
                          step="0.01" 
                          value={formData.ltv || ''} 
                          onChange={(e: any) => setFormData({...formData, ltv: e.target.value})} 
                          readOnly={!!editingId}
                          className={cn(!!editingId && "opacity-60 cursor-not-allowed bg-surface-container")}
                        />
                      </div>
                    )}

                    <ImagePicker 
                      label="Foto do Produto/Cliente"
                      value={formData.img || null}
                      onChange={(val) => setFormData({...formData, img: val})}
                    />
                  </>
                )}

                <div className="flex gap-3 pt-4">
                  {modalType === 'sales_history' ? (
                    <button 
                      onClick={() => setIsModalOpen(false)}
                      className="w-full h-14 bg-surface-container-high text-on-surface rounded-xl font-black uppercase tracking-widest transition-all"
                    >
                      Fechar
                    </button>
                  ) : (
                    <>
                      {editingId && modalType !== 'stock' && modalType !== 'price_update' && currentUser.role === 'admin' && (
                    <button 
                      type="button" 
                      onClick={() => startDelete(editingId)}
                      className="flex-grow h-touch-target-min bg-error-container text-error rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-error/10 transition-colors"
                    >
                      <Trash2 size={20} /> Excluir
                    </button>
                  )}
                  <button 
                    type="submit" 
                    className="flex-[2] h-touch-target-min bg-primary text-on-primary rounded-xl font-bold flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all text-xs sm:text-base"
                  >
                    <Save size={20} /> {
                      modalType === 'stock' ? 'Confirmar Entrada' : 
                      modalType === 'price_update' ? 'Atualizar Preço' : 
                      modalType === 'min_stock_update' ? 'Definir Mínimo' : 
                      modalType === 'pay_debt' ? 'Baixar Dívida' :
                      modalType === 'view_history' ? 'Fechar' :
                      modalType === 'password_change' ? 'Alterar Senha' :
                      modalType === 'user' ? (editingId ? 'Salvar Usuário' : 'Criar Usuário') :
                      editingId ? 'Salvar Alterações' : 'Cadastrar'
                    }
                  </button>
                </>
              )}
            </div>
          </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Chargeback Confirmation Modal */}
      <AnimatePresence>
        {confirmChargeback && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-[2rem] p-8 text-center space-y-6 shadow-2xl"
            >
              <div className="w-20 h-20 bg-error/10 text-error rounded-full flex items-center justify-center mx-auto">
                <Trash2 size={40} />
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-primary">Confirma Estorno?</h3>
                <p className="text-on-surface-variant mt-2 text-sm">
                  Deseja realmente estornar esta venda? O estoque será devolvido e o valor financeiro será removido dos relatórios.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => cancelSale(confirmChargeback)}
                  className="w-full h-14 bg-error text-on-error rounded-2xl font-bold transition-all active:scale-95"
                >
                  Sim, Estornar
                </button>
                <button 
                  onClick={() => setConfirmChargeback(null)}
                  className="w-full h-14 bg-surface-container-high text-primary rounded-2xl font-bold active:scale-95"
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirmDelete && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-[2rem] p-8 text-center space-y-6 shadow-2xl"
            >
              <div className="w-20 h-20 bg-error/10 text-error rounded-full flex items-center justify-center mx-auto">
                {confirmDelete.stage === 1 ? <Trash2 size={40} /> : <X size={40} />}
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-primary">
                  {confirmDelete.stage === 1 ? 'Confirma exclusão?' : 'ALERTA: Item com Estoque!'}
                </h3>
                <p className="text-on-surface-variant mt-2 text-sm">
                  {confirmDelete.stage === 1 
                    ? 'Esta ação removerá o produto permanentemente do seu catálogo.' 
                    : 'Atenção! Este item ainda possui unidades físicas em estoque. Tem certeza absoluta que deseja excluir os dados?'}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <button 
                  onClick={confirmDeleteAction}
                  className={cn(
                    "w-full h-14 rounded-2xl font-bold transition-all active:scale-95",
                    confirmDelete.stage === 1 ? "bg-error text-on-error" : "bg-primary text-on-primary"
                  )}
                >
                  {confirmDelete.stage === 1 ? 'Sim, Excluir' : 'Sim, Excluir mesmo assim'}
                </button>
                <button 
                  onClick={() => setConfirmDelete(null)}
                  className="w-full h-14 bg-surface-container-high text-primary rounded-2xl font-bold active:scale-95"
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Stock Error Modal */}
      <AnimatePresence>
        {stockError && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-lg">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-[2.5rem] p-10 text-center space-y-6 shadow-2xl border-4 border-error/20"
            >
              <div className="w-24 h-24 bg-error text-on-error rounded-full flex items-center justify-center mx-auto shadow-lg shadow-error/30">
                <X size={56} strokeWidth={3} />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-3xl font-black text-error leading-tight tracking-tighter">
                  ESTOQUE INSULFICIENTE
                </h3>
                <p className="text-on-surface-variant font-medium">
                  Alguns itens no carrinho excedem a quantidade disponível no estoque físico. Revise o pedido antes de prosseguir.
                </p>
              </div>

              <button 
                onClick={() => setStockError(false)}
                className="w-full h-16 bg-surface-container-highest text-primary rounded-2xl font-black text-lg active:scale-95 transition-all shadow-md"
              >
                ENTENDIDO
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

// --- Views Internas ---

function TerminalView({ items, onAdd, onUpdateQty, cart, onShowHistory }: any) {
  const [searchTerm, setSearchTerm] = useState('')
  const filteredItems = items.filter((i: Item) => 
    i.stock > 0 && i.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const cartItems = Object.entries(cart).map(([id, qty]) => {
    const item = items.find((i: any) => i.id === id)
    return { ...item, qty }
  }).filter(i => i.qty > 0)

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full items-start">
      {/* List of Products */}
      <div className="flex-grow space-y-6 w-full lg:w-2/3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <h2 className="hidden md:block text-2xl font-bold text-primary">Realizar Venda</h2>
            <button 
              onClick={onShowHistory}
              className="px-4 h-10 bg-surface-container-high text-primary rounded-xl flex items-center gap-2 text-[10px] font-black uppercase tracking-widest hover:bg-primary/5 transition-all border border-outline-variant"
            >
              <History size={16} /> Histórico
            </button>
          </div>
          <div className="relative group flex-grow max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-outline group-focus-within:text-primary transition-colors" />
            <input 
              className="w-full h-12 bg-white border-none rounded-xl pl-10 pr-4 outline-none ring-1 ring-outline-variant focus:ring-2 focus:ring-primary transition-all shadow-sm"
              placeholder="Buscar produtos pelo nome..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        {filteredItems.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-outline-variant">
            <Package className="w-12 h-12 text-outline mx-auto mb-4" />
            <p className="text-on-surface-variant font-medium">Nenhum produto encontrado ou com estoque.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredItems.map((item: Item) => (
              <div 
                key={item.id} 
                className={cn(
                  "bg-white border border-outline-variant rounded-2xl p-3 text-left shadow-sm hover:shadow-md transition-all group flex flex-col h-full relative",
                  cart[item.id] > 0 && "ring-2 ring-primary border-primary"
                )}
              >
                <div onClick={() => onAdd(item.id)} className="aspect-square bg-surface-container rounded-xl mb-3 overflow-hidden relative cursor-pointer">
                  <img src={item.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  {cart[item.id] > 0 && (
                    <div className="absolute inset-0 bg-primary/10 flex items-center justify-center">
                       <CheckCircle2 className="text-primary w-10 h-10 drop-shadow-md" />
                    </div>
                  )}
                  {cart[item.id] > 0 && (
                    <div className="absolute top-2 right-2 bg-primary text-on-primary w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black shadow-lg">
                      {cart[item.id]}
                    </div>
                  )}
                </div>
                <div className="flex-grow">
                  <p className="text-label-md text-on-surface-variant truncate font-medium">{item.name}</p>
                  <p className="text-lg font-black text-primary">R$ {item.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                </div>
                
                {cart[item.id] > 0 ? (
                  <div className="mt-3 flex items-center justify-between bg-surface-container-low rounded-xl p-1 border border-outline-variant/30">
                    <button 
                      onClick={() => onUpdateQty(item.id, -1)}
                      className="w-10 h-10 flex items-center justify-center bg-white rounded-lg shadow-sm text-primary active:scale-90 transition-transform"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="font-black text-primary">{cart[item.id]}</span>
                    <button 
                      onClick={() => onUpdateQty(item.id, 1)}
                      className="w-10 h-10 flex items-center justify-center bg-white rounded-lg shadow-sm text-primary active:scale-90 transition-transform"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => onAdd(item.id)}
                    className="mt-3 w-full h-10 bg-primary/10 text-primary rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-primary hover:text-on-primary transition-all active:scale-95"
                  >
                    Adicionar
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cart Summary (Desktop Sidebar) */}
      <div className="hidden lg:flex flex-col w-1/3 sticky top-10 bg-white border border-outline-variant rounded-[2.5rem] shadow-xl overflow-hidden max-h-[80vh]">
        <div className="p-6 border-b border-outline-variant bg-surface-container-low flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="text-primary" />
            <h3 className="font-black text-primary uppercase tracking-wider">Carrinho Atual</h3>
          </div>
          <span className="bg-primary text-on-primary px-3 py-1 rounded-full text-xs font-black">
            {cartItems.length} ITENS
          </span>
        </div>

        <div className="flex-grow overflow-y-auto p-4 space-y-3 no-scrollbar">
          {cartItems.length === 0 ? (
            <div className="py-20 text-center space-y-4 opacity-40">
              <ShoppingCart size={48} className="mx-auto" />
              <p className="font-bold uppercase text-xs">Selecione produtos para vender</p>
            </div>
          ) : (
            cartItems.map((item: any) => (
              <div key={item.id} className="p-4 bg-surface-container shadow-sm border border-outline-variant/30 rounded-2xl flex items-center gap-4 group">
                <img src={item.img} className="w-12 h-12 rounded-xl object-cover" />
                <div className="flex-grow min-w-0">
                  <p className="font-black text-sm truncate">{item.name}</p>
                  <p className="text-xs text-secondary font-bold">R$ {item.price.toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-2 bg-white rounded-xl border border-outline-variant p-1">
                  <button 
                    onClick={(e) => { e.stopPropagation(); onUpdateQty(item.id, -1); }}
                    className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-surface-container transition-colors text-primary"
                  >
                    {item.qty === 1 ? <Trash2 size={16} /> : <Minus size={16} />}
                  </button>
                  <span className="w-6 text-center font-black text-sm">{item.qty}</span>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onUpdateQty(item.id, 1); }}
                    className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-surface-container transition-colors text-primary"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function ProductsView({ items, onAdd, onEdit, onDelete, onAddToCart, userRole }: any) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-outline-variant md:p-6 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-primary">Catálogo de Produtos</h2>
          <span className="text-sm text-on-surface-variant font-medium">{items.length} definições de produtos</span>
        </div>
        <div className="flex gap-2">
          <button onClick={onAdd} className="bg-primary text-on-primary h-12 px-6 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/90 transition-colors">
            <Plus /> <span className="hidden sm:inline">Definir Novo</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item: Item) => (
          <div key={item.id} className="bg-white border border-outline-variant rounded-2xl p-4 flex flex-col gap-4 shadow-sm group relative">
            <div className="flex items-center gap-4">
              <img src={item.img} className="w-20 h-20 rounded-xl object-cover bg-surface-container" />
              <div className="flex-grow min-w-0">
                <h3 className="font-bold text-primary truncate text-lg">{item.name}</h3>
                <p className="text-sm text-on-surface-variant">{item.category || 'Sem categoria'}</p>
                <p className="font-black text-secondary">R$ {item.price.toFixed(2)}</p>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={() => onAddToCart(item.id)}
                disabled={item.stock <= 0}
                className={cn(
                  "flex-grow h-12 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95",
                  item.stock > 0 ? "bg-primary text-on-primary shadow-md" : "bg-surface-container text-outline opacity-50 cursor-not-allowed"
                )}
              >
                <ShoppingCart size={18} /> Vender Agora
              </button>
              <button onClick={() => onEdit(item)} className="p-3 bg-surface-container-high rounded-xl text-primary hover:bg-primary hover:text-white transition-colors" title="Editar">
                <Edit2 size={18} />
              </button>
              {userRole === 'admin' && (
                <button onClick={() => onDelete(item.id)} className="p-3 bg-surface-container-high rounded-xl text-error hover:bg-error hover:text-white transition-colors" title="Excluir">
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      
      <button onClick={onAdd} className="md:hidden fixed bottom-24 right-6 w-16 h-16 bg-primary text-on-primary rounded-full shadow-xl flex items-center justify-center z-30">
        <Plus size={32} />
      </button>
    </div>
  )
}

function InventoryView({ items, onUpdateStock, onUpdatePrice, onUpdateMinStock }: any) {
  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-2xl border border-outline-variant md:p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-primary">Gestão de Estoques</h2>
        <p className="text-sm text-on-surface-variant font-medium">Controle de unidades físicas, alertas de reposição e preços</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-20 md:pb-0">
        {items.map((item: Item) => (
          <div key={item.id} className="bg-white border border-outline-variant rounded-2xl p-4 flex flex-col gap-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
              <img src={item.img} className="w-16 h-16 rounded-xl object-cover bg-surface-container" />
              <div className="flex-grow min-w-0">
                <h3 className="font-bold text-primary truncate">{item.name}</h3>
                <p className="text-xl font-bold text-secondary">R$ {item.price.toFixed(2)}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-surface-container-low p-3 rounded-xl border border-outline-variant/30 flex flex-col items-center">
                <span className="text-[10px] font-black text-on-surface-variant uppercase mb-1">Estoque</span>
                <span className={cn("text-lg font-black", item.stock <= (item.minStock || 5) ? "text-error" : "text-secondary")}>
                  {item.stock} <span className="text-[10px] uppercase">UN</span>
                </span>
              </div>
              <div className="bg-surface-container-low p-3 rounded-xl border border-outline-variant/30 flex flex-col items-center group relative">
                <span className="text-[10px] font-black text-on-surface-variant uppercase mb-1">Mínimo</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-black text-primary">{item.minStock || 5}</span>
                  <button 
                    onClick={() => onUpdateMinStock(item)}
                    className="p-1 hover:bg-primary/10 rounded-md text-primary transition-colors"
                    title="Definir estoque mínimo"
                  >
                    <Edit2 size={12} />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => onUpdateStock(item)}
                className="h-11 bg-primary text-on-primary rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all text-xs"
              >
                <Plus size={16} /> Entrada
              </button>
              <button 
                onClick={() => onUpdatePrice(item)}
                className="h-11 bg-white text-primary border border-outline-variant rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all text-xs hover:bg-surface-container"
              >
                <Edit2 size={16} /> Edit. Preço
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function CustomersView({ customers, onAdd, onEdit, onPay, onViewHistory, onDelete, userRole }: any) {
  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-outline-variant md:p-6 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-primary">Base de Clientes</h2>
          <span className="text-sm text-on-surface-variant font-medium">{customers.length} clientes ativos</span>
        </div>
        <button onClick={onAdd} className="bg-secondary text-on-secondary h-12 px-6 rounded-xl font-bold flex items-center gap-2 hover:bg-secondary/90 transition-colors">
          <Plus /> <span className="hidden sm:inline">Novo Cliente</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {customers.map((c: Customer) => (
          <div key={c.id} className="bg-white border border-outline-variant rounded-[2rem] p-5 flex flex-col gap-5 shadow-sm relative overflow-hidden group">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-surface-container rounded-2xl flex items-center justify-center overflow-hidden border border-outline-variant group-hover:scale-105 transition-transform">
                {c.img ? <img src={c.img} className="w-full h-full object-cover" /> : <Users className="text-outline w-8 h-8" />}
              </div>
              <div className="flex-grow min-w-0">
                <h3 className="font-black text-on-surface text-xl truncate tracking-tight">{c.name}</h3>
                <p className="text-xs text-on-surface-variant font-medium flex items-center gap-1 mt-0.5 truncate">
                  <Package size={12} className="shrink-0" /> {c.address || 'Endereço não cadastrado'}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <button onClick={() => onEdit(c)} className="p-2 sm:p-3 bg-surface-container-high rounded-xl text-primary hover:bg-primary hover:text-white transition-all active:scale-95">
                  <Edit2 size={18} />
                </button>
                {userRole === 'admin' && (
                  <button onClick={() => onDelete(c.id)} className="p-2 sm:p-3 bg-surface-container-high rounded-xl text-error hover:bg-error hover:text-white transition-all active:scale-95">
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30 flex flex-col justify-between">
                <span className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest">Dívida Atual</span>
                <span className={cn("text-lg font-black mt-1", c.debtBalance > 0 ? "text-error" : "text-outline")}>
                  R$ {c.debtBalance.toFixed(2)}
                </span>
              </div>
              <div className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30 flex flex-col justify-between">
                <span className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest">LTV Total</span>
                <span className="text-lg font-black mt-1 text-secondary">
                  R$ {c.ltv.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => onPay(c)}
                disabled={c.debtBalance <= 0}
                className={cn(
                  "flex-grow h-12 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95",
                  c.debtBalance > 0 
                    ? "bg-secondary text-on-secondary shadow-md" 
                    : "bg-surface-container text-outline opacity-50 cursor-not-allowed"
                )}
              >
                <Banknote size={16} /> Pagar Dívida
              </button>
              <button 
                onClick={() => onViewHistory(c)}
                className="flex-grow h-12 bg-white text-primary border border-outline-variant rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95 hover:bg-surface-container shadow-sm"
              >
                <History size={16} /> Histórico
              </button>
            </div>

            {/* Indicator of overdue */}
            {c.debtBalance > 0 && (
              <div className="absolute top-[-20px] right-[-20px] w-12 h-12 bg-error rotate-45" />
            )}
          </div>
        ))}
      </div>
      
      {/* FAB Mobile Only */}
      <button onClick={onAdd} className="md:hidden fixed bottom-24 right-6 w-16 h-16 bg-secondary text-on-secondary rounded-full shadow-xl flex items-center justify-center hover:scale-110 active:scale-90 transition-all z-30">
        <Plus size={32} />
      </button>
    </div>
  )
}

function ReportsView({ items, customers, transactions }: any) {
  const currentYear = new Date().getFullYear().toString()
  const currentMonth = (new Date().getMonth() + 1).toString().padStart(2, '0')
  
  const [monthFilter, setMonthFilter] = useState(currentMonth)
  const [yearFilter, setYearFilter] = useState(currentYear)
  const [yearOnlyFilter, setYearOnlyFilter] = useState(currentYear)

  const monthlyStats = useMemo(() => {
    return (transactions || [])
      .filter((t: any) => {
        if (t.type !== 'venda' || t.status === 'canceled') return false
        const parts = t.date.split('/')
        if (parts.length !== 3) return false
        const [, m, y] = parts
        return m === monthFilter && y === yearFilter
      })
      .reduce((acc: any, t: any) => ({
        revenue: acc.revenue + (t.amount || 0),
        profit: acc.profit + (t.profit || 0)
      }), { revenue: 0, profit: 0 })
  }, [transactions, monthFilter, yearFilter])

  const annualStats = useMemo(() => {
    return (transactions || [])
      .filter((t: any) => {
        if (t.type !== 'venda' || t.status === 'canceled') return false
        const parts = t.date.split('/')
        if (parts.length !== 3) return false
        const [,, y] = parts
        return y === yearOnlyFilter
      })
      .reduce((acc: any, t: any) => ({
        revenue: acc.revenue + (t.amount || 0),
        profit: acc.profit + (t.profit || 0)
      }), { revenue: 0, profit: 0 })
  }, [transactions, yearOnlyFilter])

  const totalDebt = useMemo(() => {
    return customers.reduce((acc: number, c: any) => acc + (c.debtBalance || 0), 0)
  }, [customers])

  const months = [
    { v: '01', l: 'Janeiro' }, { v: '02', l: 'Fevereiro' }, { v: '03', l: 'Março' },
    { v: '04', l: 'Abril' }, { v: '05', l: 'Maio' }, { v: '06', l: 'Junho' },
    { v: '07', l: 'Julho' }, { v: '08', l: 'Agosto' }, { v: '09', l: 'Setembro' },
    { v: '10', l: 'Outubro' }, { v: '11', l: 'Novembro' }, { v: '12', l: 'Dezembro' }
  ]

  const years = ['2023', '2024', '2025', '2026']

  return (
    <div className="space-y-6 pb-20">
      <div className="bg-white p-6 rounded-[2rem] border border-outline-variant shadow-sm">
        <h2 className="text-2xl font-black text-primary tracking-tight mb-6">Relatórios Financeiros</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card Lucro Mensal */}
          <div className="bg-surface-container-low p-5 rounded-3xl border border-outline-variant space-y-4">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest">Resumo Mensal</p>
                <div>
                  <p className="text-[10px] text-on-surface-variant font-bold">Vendas: R$ {monthlyStats.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                  <p className="text-2xl font-black text-secondary">Lucro: R$ {monthlyStats.profit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                </div>
              </div>
              <div className="p-2 bg-secondary/10 text-secondary rounded-lg">
                <BarChart3 size={20} />
              </div>
            </div>
            <div className="flex gap-2">
              <select 
                value={monthFilter} 
                onChange={(e) => setMonthFilter(e.target.value)}
                className="flex-grow h-9 bg-white border border-outline-variant rounded-lg px-2 text-[10px] font-bold outline-none"
              >
                {months.map(m => <option key={m.v} value={m.v}>{m.l}</option>)}
              </select>
              <select 
                value={yearFilter} 
                onChange={(e) => setYearFilter(e.target.value)}
                className="w-20 h-9 bg-white border border-outline-variant rounded-lg px-2 text-[10px] font-bold outline-none"
              >
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>

          {/* Card Lucro Anual */}
          <div className="bg-surface-container-low p-5 rounded-3xl border border-outline-variant space-y-4">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest">Resumo Anual</p>
                <div>
                  <p className="text-[10px] text-on-surface-variant font-bold">Vendas: R$ {annualStats.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                  <p className="text-2xl font-black text-primary">Lucro: R$ {annualStats.profit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                </div>
              </div>
              <div className="p-2 bg-primary/10 text-primary rounded-lg">
                <LayoutGrid size={20} />
              </div>
            </div>
            <select 
              value={yearOnlyFilter} 
              onChange={(e) => setYearOnlyFilter(e.target.value)}
              className="w-full h-9 bg-white border border-outline-variant rounded-lg px-2 text-[10px] font-bold outline-none"
            >
              {years.map(y => <option key={y} value={y}>{y} (Ano Completo)</option>)}
            </select>
          </div>

          {/* Card Dívida Total */}
          <div className="bg-error/5 p-5 rounded-3xl border border-error/20 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest">Dívida Total Clientes</p>
                <p className="text-2xl font-black text-error">R$ {totalDebt.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="p-2 bg-error/10 text-error rounded-lg">
                <Users size={20} />
              </div>
            </div>
            <div className="h-9 flex items-center px-3 bg-white/50 rounded-lg border border-error/10">
              <p className="text-[10px] font-bold text-error">Total a receber na ficha</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-outline-variant flex flex-col justify-between aspect-video md:aspect-square">
          <p className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest">Itens no Catálogo</p>
          <div className="text-5xl font-black text-primary">{items.length}</div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-outline-variant flex flex-col justify-between aspect-video md:aspect-square">
          <p className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest">Estoque Crítico</p>
          <div className="text-5xl font-black text-error">{items.filter((i: any) => i.stock <= (i.minStock || 5)).length}</div>
        </div>
      </div>
    </div>
  )
}

function UsersView({ users, onAdd, onEdit, onDelete, currentUser }: any) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-outline-variant md:p-6 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-primary tracking-tight">Gestão de Usuários</h2>
          <p className="text-sm text-on-surface-variant font-medium">Controle quem acessa o sistema</p>
        </div>
        <button 
          onClick={onAdd}
          className="bg-primary text-on-primary px-6 h-12 rounded-xl font-black flex items-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-all text-sm uppercase tracking-wider"
        >
          <UserPlus size={20} /> Novo Usuário
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map((u: User) => (
          <div key={u.id} className="bg-white border border-outline-variant rounded-2xl p-5 flex items-center gap-4 shadow-sm group">
            <div className="w-12 h-12 bg-surface-container rounded-full flex items-center justify-center text-primary font-black text-xl">
              {u.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-grow min-w-0">
              <h3 className="font-bold text-primary truncate text-lg">{u.name}</h3>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-black uppercase bg-surface-container-high px-2 py-0.5 rounded text-on-surface-variant truncate max-w-[200px]">
                  {u.email}
                </span>
                <span className={cn(
                  "text-[10px] font-black uppercase px-2 py-0.5 rounded",
                  u.role === 'admin' ? "bg-secondary/10 text-secondary" : "bg-outline-variant/30 text-on-surface-variant"
                )}>
                  {u.role}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => onEdit(u)} 
                className="p-3 bg-surface-container-high rounded-xl text-primary hover:bg-primary hover:text-white transition-colors"
                title="Editar Usuário"
              >
                <Edit2 size={18} />
              </button>
              {users.length > 1 && u.id !== currentUser?.id && (
                <button 
                  onClick={() => {
                    if (window.confirm("Deseja realmente excluir este usuário?")) {
                      onDelete(u.id)
                    }
                  }} 
                  className="p-3 bg-surface-container-high rounded-xl text-error hover:bg-error hover:text-white transition-colors"
                  title="Excluir Usuário"
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function CheckoutView({ cart, total, items, customers, setTab, onFinish }: any) {
  const [payment, setPayment] = useState<'pix' | 'dinheiro'>('pix')
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('')
  const [chargeToAccount, setChargeToAccount] = useState(false)

  const selectedCustomer = customers.find((c: any) => c.id === selectedCustomerId)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => setTab('terminal')} className="p-2"><ArrowLeft /></button>
        <h2 className="text-xl font-bold">Resumo do Pedido</h2>
      </div>

      <div className="bg-white rounded-3xl border border-outline-variant overflow-hidden">
        <div className="max-h-60 overflow-y-auto">
          {Object.entries(cart).map(([id, qty]: any) => {
            const item = items.find((i: any) => i.id === id)
            return (
              <div key={id} className="p-4 flex justify-between items-center border-b border-outline-variant last:border-0 hover:bg-surface-container-low transition-colors">
                <div>
                  <p className="font-bold">{item?.name}</p>
                  <p className="text-sm text-on-surface-variant">{qty} unidade(s) x R$ {item?.price.toFixed(2)}</p>
                </div>
                <p className="font-bold text-primary">R$ {(item!.price * qty).toFixed(2)}</p>
              </div>
            )
          })}
        </div>
        <div className="p-6 bg-surface-container-low flex justify-between items-baseline border-t border-outline-variant">
          <span className="text-xl font-bold text-on-surface-variant">TOTAL</span>
          <span className="text-3xl font-bold text-primary font-display-price">R$ {total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
        </div>
      </div>

      {/* Seleção de Cliente */}
      <div className="bg-white p-6 rounded-3xl border border-outline-variant space-y-4">
        <div className="flex items-center gap-2 text-primary">
          <Users size={20} />
          <h3 className="font-bold">Vincular Cliente (Opcional)</h3>
        </div>
        
        <select 
          value={selectedCustomerId}
          onChange={(e) => setSelectedCustomerId(e.target.value)}
          className="w-full h-12 bg-surface-container-low border border-outline-variant rounded-xl px-4 outline-none focus:ring-2 focus:ring-primary transition-all"
        >
          <option value="">Selecione um cliente...</option>
          {customers.map((c: any) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        {selectedCustomerId && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }} 
            animate={{ opacity: 1, height: 'auto' }}
            className="flex items-center gap-3 p-4 bg-surface-container rounded-2xl border border-outline-variant"
          >
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
              <Users size={20} />
            </div>
            <div className="flex-grow">
              <p className="font-bold text-sm">{selectedCustomer?.name}</p>
              <p className="text-xs text-on-surface-variant">Saldo atual em LTV: R$ {selectedCustomer?.ltv.toFixed(2)}</p>
            </div>
            <label className="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded-xl border border-outline-variant shadow-sm active:scale-95 transition-all">
              <input 
                type="checkbox" 
                checked={chargeToAccount} 
                onChange={(e) => setChargeToAccount(e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
              <span className="text-xs font-bold text-primary">Lançar na conta</span>
            </label>
          </motion.div>
        )}
      </div>
      
      {!chargeToAccount && (
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => setPayment('pix')}
            className={cn(
              "p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 font-bold",
              payment === 'pix' 
                ? "bg-secondary-container border-secondary text-on-secondary-container font-black" 
                : "bg-white border-outline-variant text-on-surface-variant"
            )}
          >
            <QrCode size={32} /> Pix
          </button>
          <button 
            onClick={() => setPayment('dinheiro')}
            className={cn(
              "p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 font-bold",
              payment === 'dinheiro' 
                ? "bg-secondary-container border-secondary text-on-secondary-container font-black" 
                : "bg-white border-outline-variant text-on-surface-variant"
            )}
          >
            <Banknote size={32} /> Dinheiro
          </button>
        </div>
      )}

      {chargeToAccount && (
        <div className="bg-secondary-container border-2 border-dashed border-secondary p-4 rounded-2xl text-center">
          <p className="text-secondary font-bold flex items-center justify-center gap-2">
            <CheckCircle2 size={16} /> Pagamento será registrado na ficha do cliente
          </p>
        </div>
      )}

      <button 
        onClick={() => onFinish(selectedCustomerId || undefined, chargeToAccount)} 
        className="w-full h-16 bg-primary text-on-primary rounded-2xl font-bold text-xl flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all"
      >
        <CheckCircle2 size={24} /> {chargeToAccount ? 'Confirmar Lançamento' : 'Finalizar Venda'}
      </button>
    </div>
  )
}

function NavBtnMobile({ active, onClick, icon, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-4 w-full p-4 rounded-xl transition-all font-black uppercase text-[11px] tracking-wider",
        active ? "bg-primary text-on-primary shadow-lg" : "text-on-surface-variant hover:bg-surface-container"
      )}
    >
      {React.cloneElement(icon, { className: "w-5 h-5", strokeWidth: 3 })}
      <span>{label}</span>
    </button>
  )
}

function NavBtnDesktop({ active, onClick, icon, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-4 w-full p-4 rounded-2xl transition-all font-bold",
        active ? "bg-primary text-on-primary shadow-md" : "text-on-surface-variant hover:bg-surface-container"
      )}
    >
      {React.cloneElement(icon, { className: "w-6 h-6" })}
      <span className="text-sm">{label}</span>
    </button>
  )
}
