import React, { useEffect, useMemo, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Divider, TextInput } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';

import { initializeDatabase, getAllCustomers, getAllMedicines, getDashboardMetrics, getPurchaseHistory, getSales, getStore } from './src/lib/database';
import { seedDemoData } from './src/lib/seed';
import { theme } from './src/theme';
import { Customer, Medicine, TabKey } from './src/types';
import { calculateInvoiceTotals } from './src/services/billingService';
import { buildSmsMessage, buildWhatsAppMessage } from './src/services/messageService';
import { summarizePurchases } from './src/services/purchaseService';
import { getAiSuggestions } from './src/services/reportService';
import { getPrescriptionReview } from './src/services/prescriptionService';

const tabs: { key: TabKey; label: string }[] = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'medicines', label: 'Medicines' },
  { key: 'inventory', label: 'Inventory' },
  { key: 'customers', label: 'Customers' },
  { key: 'billing', label: 'Billing' },
  { key: 'purchases', label: 'Purchases' },
  { key: 'prescriptions', label: 'Prescriptions' },
  { key: 'reports', label: 'Reports' },
  { key: 'ai', label: 'AI' },
  { key: 'settings', label: 'Setup' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [sales, setSales] = useState<any[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [storeName, setStoreName] = useState('MediStore AI');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [selectedMedicineId, setSelectedMedicineId] = useState<string>('');
  const [quantity, setQuantity] = useState('1');
  const [metrics, setMetrics] = useState({ totalCustomers: 0, totalMedicines: 0, totalSales: 0, pendingBalance: 0, lowStockCount: 0 });

  const refreshData = () => {
    const nextCustomers = getAllCustomers();
    const nextMedicines = getAllMedicines();
    const store = getStore();

    setCustomers(nextCustomers);
    setMedicines(nextMedicines);
    setSales(getSales());
    setPurchases(getPurchaseHistory());
    setMetrics(getDashboardMetrics());
    if (store) {
      setStoreName(store.name);
    }
    if (nextCustomers.length > 0 && !selectedCustomerId) {
      setSelectedCustomerId(nextCustomers[0].id);
    }
    if (nextMedicines.length > 0 && !selectedMedicineId) {
      setSelectedMedicineId(nextMedicines[0].id);
    }
  };

  useEffect(() => {
    initializeDatabase();
    seedDemoData();
    refreshData();
  }, []);

  const selectedCustomer = customers.find((item) => item.id === selectedCustomerId) ?? customers[0] ?? null;
  const selectedMedicine = medicines.find((item) => item.id === selectedMedicineId) ?? medicines[0] ?? null;

  const lowStock = medicines.filter((item) => item.quantity < 25);
  const purchaseSummary = summarizePurchases(purchases);
  const aiSuggestions = getAiSuggestions(medicines, sales);
  const prescriptionReview = getPrescriptionReview();

  const invoicePreview = useMemo(() => {
    if (!selectedMedicine) {
      return { subtotal: 0, discountAmount: 0, gstAmount: 0, total: 0 };
    }

    const qty = Number(quantity) || 1;
    return calculateInvoiceTotals([
      {
        quantity: qty,
        mrp: selectedMedicine.sellingPrice,
        discount: 5,
        gst: selectedMedicine.gst,
      },
    ]);
  }, [quantity, selectedMedicine]);

  const smsPreview = selectedCustomer
    ? buildSmsMessage({
        customerName: selectedCustomer.name,
        storeName,
        billNumber: 'MS-1048',
        billDate: '2026-10-31',
        totalAmount: invoicePreview.total,
        paidAmount: invoicePreview.total,
        balanceAmount: 0,
      })
    : 'Select a customer to preview the message';

  const whatsappPreview = selectedCustomer
    ? buildWhatsAppMessage({
        customerName: selectedCustomer.name,
        storeName,
        billNumber: 'MS-1048',
        totalAmount: invoicePreview.total,
        paidAmount: invoicePreview.total,
        balanceAmount: 0,
      })
    : 'Select a customer to preview this message';

  const renderDashboard = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Pharmacy operations</Text>
      <View style={styles.kpiGrid}>
        <StatCard label="Today's sales" value={`₹${metrics.totalSales.toLocaleString('en-IN')}`} tone="primary" />
        <StatCard label="Customers" value={String(metrics.totalCustomers)} tone="secondary" />
        <StatCard label="Medicines" value={String(metrics.totalMedicines)} tone="accent" />
        <StatCard label="Low stock" value={String(metrics.lowStockCount)} tone="danger" />
      </View>

      <Text style={styles.sectionTitle}>Recent bills</Text>
      {sales.map((item) => (
        <Card key={item.id} style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>{item.customerName}</Text>
            <Text style={styles.mutedText}>Total: ₹{Number(item.total).toLocaleString('en-IN')}</Text>
            <Text style={styles.mutedText}>{new Date(item.createdAt).toLocaleDateString()}</Text>
          </Card.Content>
        </Card>
      ))}
    </ScrollView>
  );

  const renderMedicines = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Medicine catalogue</Text>
      {medicines.map((item) => (
        <Card key={item.id} style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.mutedText}>{item.brand} • {item.strength} • {item.category}</Text>
            <Text style={styles.mutedText}>Stock: {item.quantity} | MRP: ₹{item.mrp} | GST: {item.gst}%</Text>
          </Card.Content>
        </Card>
      ))}
    </ScrollView>
  );

  const renderInventory = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Inventory management</Text>
      <View style={styles.kpiGrid}>
        <StatCard label="Low stock" value={String(lowStock.length)} tone="danger" />
        <StatCard label="Expiring soon" value="3 batches" tone="accent" />
        <StatCard label="Sales today" value={`₹${metrics.totalSales.toLocaleString('en-IN')}`} tone="primary" />
        <StatCard label="Pending" value={`₹${metrics.pendingBalance.toLocaleString('en-IN')}`} tone="secondary" />
      </View>

      <Text style={styles.sectionTitle}>Stock alerts</Text>
      {lowStock.length > 0 ? lowStock.map((item) => (
        <Card key={item.id} style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.mutedText}>Remaining: {item.quantity} units</Text>
          </Card.Content>
        </Card>
      )) : <Text style={styles.mutedText}>No critical stock alerts.</Text>}
    </ScrollView>
  );

  const renderCustomers = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Customer register</Text>
      {customers.map((customer) => (
        <Card key={customer.id} style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>{customer.name}</Text>
            <Text style={styles.mutedText}>{customer.phone}</Text>
            <Text style={styles.mutedText}>Outstanding: ₹{customer.outstandingBalance}</Text>
            <Text style={styles.mutedText}>Consent: {customer.communicationConsent ? 'Yes' : 'No'}</Text>
          </Card.Content>
        </Card>
      ))}
    </ScrollView>
  );

  const renderBilling = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Billing workspace</Text>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Customer</Text>
          {customers.length > 0 && (
            <View style={styles.pillList}>
              {customers.map((customer) => (
                <Button
                  key={customer.id}
                  mode={selectedCustomer?.id === customer.id ? 'contained' : 'outlined'}
                  onPress={() => setSelectedCustomerId(customer.id)}
                  style={styles.pill}
                >
                  {customer.name}
                </Button>
              ))}
            </View>
          )}

          <Text style={styles.sectionTitle}>Medicine</Text>
          {medicines.length > 0 && (
            <View style={styles.pillList}>
              {medicines.map((medicine) => (
                <Button
                  key={medicine.id}
                  mode={selectedMedicine?.id === medicine.id ? 'contained' : 'outlined'}
                  onPress={() => setSelectedMedicineId(medicine.id)}
                  style={styles.pill}
                >
                  {medicine.name}
                </Button>
              ))}
            </View>
          )}

          <TextInput label="Quantity" value={quantity} onChangeText={setQuantity} keyboardType="numeric" />

          <View style={styles.summaryBox}>
            <Text style={styles.summaryLine}>Subtotal: ₹{invoicePreview.subtotal}</Text>
            <Text style={styles.summaryLine}>Discount: -₹{invoicePreview.discountAmount}</Text>
            <Text style={styles.summaryLine}>GST: ₹{invoicePreview.gstAmount}</Text>
            <Text style={styles.summaryTotal}>Total: ₹{invoicePreview.total}</Text>
          </View>

          <Text style={styles.sectionTitle}>SMS preview</Text>
          <Text style={styles.mutedText}>{smsPreview}</Text>

          <Text style={styles.sectionTitle}>WhatsApp preview</Text>
          <Text style={styles.mutedText}>{whatsappPreview}</Text>
        </Card.Content>
      </Card>
    </ScrollView>
  );

  const renderPurchases = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Purchase management</Text>
      <View style={styles.kpiGrid}>
        <StatCard label="Purchase value" value={`₹${purchaseSummary.total.toLocaleString('en-IN')}`} tone="primary" />
        <StatCard label="Pending" value={`₹${purchaseSummary.pending.toLocaleString('en-IN')}`} tone="danger" />
      </View>
      {purchases.map((purchase) => (
        <Card key={purchase.id} style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>{purchase.supplierName}</Text>
            <Text style={styles.mutedText}>Invoice: {purchase.invoiceNumber}</Text>
            <Text style={styles.mutedText}>Total: ₹{Number(purchase.total).toLocaleString('en-IN')} | Status: {purchase.status}</Text>
          </Card.Content>
        </Card>
      ))}
    </ScrollView>
  );

  const renderPrescriptions = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Prescription management</Text>
      {prescriptionReview.map((item) => (
        <Card key={item.id} style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>{item.customerName}</Text>
            <Text style={styles.mutedText}>Status: {item.status}</Text>
            <Text style={styles.mutedText}>{item.notes}</Text>
          </Card.Content>
        </Card>
      ))}
    </ScrollView>
  );

  const renderReports = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Sales and reports</Text>
      <View style={styles.kpiGrid}>
        <StatCard label="Revenue" value={`₹${metrics.totalSales.toLocaleString('en-IN')}`} tone="primary" />
        <StatCard label="Outstanding" value={`₹${metrics.pendingBalance.toLocaleString('en-IN')}`} tone="secondary" />
        <StatCard label="Low stock" value={String(lowStock.length)} tone="accent" />
        <StatCard label="Customers" value={String(metrics.totalCustomers)} tone="danger" />
      </View>
    </ScrollView>
  );

  const renderAI = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.heading}>AI and assistant features</Text>
      {aiSuggestions.map((item) => (
        <Card key={item.id} style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.mutedText}>{item.detail}</Text>
          </Card.Content>
        </Card>
      ))}
    </ScrollView>
  );

  const renderSettings = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Store setup and sync</Text>
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Store</Text>
          <Text style={styles.mutedText}>{storeName}</Text>
          <Divider style={styles.divider} />
          <Text style={styles.cardTitle}>Offline-first architecture</Text>
          <Text style={styles.mutedText}>- Local SQLite repository layer</Text>
          <Text style={styles.mutedText}>- Secure local session and backup support</Text>
          <Text style={styles.mutedText}>- Sync queue for future cloud migration</Text>
          <Text style={styles.mutedText}>- AI features kept behind human review</Text>
        </Card.Content>
      </Card>
    </ScrollView>
  );

  const currentScreen =
    activeTab === 'dashboard'
      ? renderDashboard()
      : activeTab === 'medicines'
        ? renderMedicines()
        : activeTab === 'inventory'
          ? renderInventory()
          : activeTab === 'customers'
            ? renderCustomers()
            : activeTab === 'billing'
              ? renderBilling()
              : activeTab === 'purchases'
                ? renderPurchases()
                : activeTab === 'prescriptions'
                  ? renderPrescriptions()
                  : activeTab === 'reports'
                    ? renderReports()
                    : activeTab === 'ai'
                      ? renderAI()
                      : renderSettings();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.topBar}>
        <Text style={styles.appName}>MediStore AI</Text>
      </View>
      <View style={styles.tabBar}>
        {tabs.map((tab) => (
          <Button
            key={tab.key}
            mode={activeTab === tab.key ? 'contained' : 'text'}
            onPress={() => setActiveTab(tab.key)}
            compact
            style={styles.tabButton}
          >
            {tab.label}
          </Button>
        ))}
      </View>
      {currentScreen}
    </SafeAreaView>
  );
}

function StatCard({ label, value, tone }: { label: string; value: string; tone: 'primary' | 'secondary' | 'accent' | 'danger' }) {
  const palette = {
    primary: { backgroundColor: theme.colors.primary, text: '#fff' },
    secondary: { backgroundColor: theme.colors.secondary, text: '#fff' },
    accent: { backgroundColor: theme.colors.accent, text: '#fff' },
    danger: { backgroundColor: theme.colors.danger, text: '#fff' },
  };

  return (
    <View style={[styles.statCard, { backgroundColor: palette[tone].backgroundColor }]}>
      <Text style={[styles.statLabel, { color: palette[tone].text }]}>{label}</Text>
      <Text style={[styles.statValue, { color: palette[tone].text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  topBar: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
    backgroundColor: theme.colors.cards,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  appName: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  tabBar: {
    backgroundColor: theme.colors.cards,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tabButton: {
    margin: 4,
  },
  content: {
    padding: theme.spacing.md,
    gap: 12,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.colors.text,
  },
  sectionTitle: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    width: '47%',
    padding: 16,
    borderRadius: theme.radius.md,
    minHeight: 100,
    justifyContent: 'center',
  },
  statLabel: {
    fontSize: 13,
    opacity: 0.9,
  },
  statValue: {
    marginTop: 6,
    fontSize: 22,
    fontWeight: '700',
  },
  card: {
    marginBottom: 8,
    borderRadius: theme.radius.md,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  mutedText: {
    fontSize: 14,
    color: theme.colors.muted,
    marginTop: 4,
  },
  divider: {
    marginVertical: 12,
  },
  pillList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 8,
  },
  pill: {
    margin: 4,
  },
  summaryBox: {
    backgroundColor: '#EEF6FF',
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginTop: theme.spacing.md,
  },
  summaryLine: {
    fontSize: 14,
    color: theme.colors.text,
    marginBottom: 4,
  },
  summaryTotal: {
    marginTop: 8,
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.primary,
  },
});
