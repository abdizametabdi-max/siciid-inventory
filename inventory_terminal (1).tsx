import React, { useState, useEffect } from 'react';
import { 
  Building2,
  Package, 
  Plus, 
  Search, 
  MapPin, 
  Camera, 
  Upload, 
  AlertTriangle, 
  Clock, 
  ChevronRight, 
  Trash2,
  X,
  CheckCircle,
  Truck,
  FileSpreadsheet,
  Users,
  LogOut,
  ShieldCheck,
  Smartphone,
  Edit2,
  Info,
  ChevronLeft,
  MessageSquare
} from 'lucide-react';

// Master Hargeisa Storage Sites
const SITES = [
  "SITE 1 (DHEXE)",
  "SITE 2 (LUUQA)",
  "SITE 3 (DARUURAHA)",
  "SITE 4 (CABAAYE)",
  "SITE 5 (NASIYE)",
  "SITE 6 (XARAARO)"
];

// Daily Retail / Main Hub Location
const SPECIAL_HUB = "HRG - MEHERADA";

// Wajaale Regional Warehouses
const WAJAALE_SITES = [
  "W-SITE1",
  "W-SITE2",
  "W-SITE3",
  "W-SITE4"
];

// Consolidate all possible destinations for select filters and routers
const ALL_POSSIBLE_SITES = [...SITES, SPECIAL_HUB, ...WAJAALE_SITES];

const INITIAL_PRODUCTS = [
  {
    id: "prod-1",
    name: "Premium Cotton Textile Fabric",
    category: "Textiles",
    unit: "meters",
    site: "SITE 1 (DHEXE)",
    initialDate: "2026-07-02",
    hasColors: true,
    colors: {
      "Red": 120.50,
      "Black": 85.25,
      "White": 40.00
    },
    totalQuantity: 245.75,
    minStock: 50.00,
    notes: "Keep in climate-controlled environments. High-quality premium rolls.",
    images: [
      "https://images.unsplash.com/photo-1584184924103-e310d9dc85fc?auto=format&fit=crop&q=80&w=400",
      "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&q=80&w=400"
    ]
  },
  {
    id: "prod-2",
    name: "Industrial PVC Conduit Pipes",
    category: "Hardware",
    unit: "pcs",
    site: "SITE 3 (DARUURAHA)",
    initialDate: "2026-07-01",
    hasColors: false,
    colors: {},
    totalQuantity: 450,
    minStock: 100,
    notes: "Heavy duty structural pipes. Standard length is 6 meters.",
    images: [
      "https://images.unsplash.com/photo-1542060748-10c28b629f6f?auto=format&fit=crop&q=80&w=400",
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=400"
    ]
  }
];

const INITIAL_TRANSACTIONS = [
  { 
    id: "tx-1", 
    productId: "prod-1", 
    productName: "Premium Cotton Textile Fabric", 
    type: "IN", 
    quantity: 50.5, 
    color: "Red", 
    date: "2026-07-02 14:32", 
    personnel: "Abdizamed Abdi", 
    site: "SITE 1 (DHEXE)" 
  },
  { 
    id: "tx-2", 
    productId: "prod-2", 
    productName: "Industrial PVC Conduit Pipes", 
    type: "OUT", 
    quantity: 20, 
    color: "No Color", 
    date: "2026-07-02 11:15", 
    personnel: "Ali Ghedi", 
    site: "SITE 3 (DARUURAHA)" 
  }
];

export default function App() {
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('sam_light_products_v5');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('sam_light_transactions_v5');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [usersList, setUsersList] = useState(() => {
    const saved = localStorage.getItem('sam_users_list_v5');
    return saved ? JSON.parse(saved) : [
      { email: "abdizametabdi@gmail.com", password: "Abdi1122@", name: "Abdizamed Abdi", role: "Admin", approved: true }
    ];
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('sam_current_user_v5');
    return saved ? JSON.parse(saved) : null;
  });

  // Auth Modes & Forms
  const [authMode, setAuthMode] = useState('login'); 
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');

  // Password Update Modal
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [newPasswordValue, setNewPasswordValue] = useState('');

  // Navigation Routings
  const [activeTab, setActiveTab] = useState('inventory'); 
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSiteFilter, setSelectedSiteFilter] = useState('All');
  
  // Product Detail Overlay State (including carousel image tracker)
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailCarouselIndex, setDetailCarouselIndex] = useState(0);
  const [adjustmentType, setAdjustmentType] = useState('IN'); 
  const [selectedColorForAction, setSelectedColorForAction] = useState('No Color');
  const [adjustQty, setAdjustQty] = useState('');
  
  // Custom Confirmation Dialog Overlay states
  const [customConfirmModal, setCustomConfirmModal] = useState(null); 

  // Product Editing Overlay
  const [editingProduct, setEditingProduct] = useState(null);
  
  // Product Creation & Edit Fields (Removed SKU)
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newUnit, setNewUnit] = useState('pcs'); 
  const [newSite, setNewSite] = useState(SITES[0]);
  const [newMinStock, setNewMinStock] = useState('10');
  const [newQty, setNewQty] = useState('0');
  const [newNotes, setNewNotes] = useState('');
  const [newImagesList, setNewImagesList] = useState([]); 

  const [hasColorsSetup, setHasColorsSetup] = useState(false);
  const [visibleColorsCount, setVisibleColorsCount] = useState(3); // Start with 3 visible, up to 12
  const [colorInputs, setColorInputs] = useState([
    { name: 'Red', qty: '0' },
    { name: 'Black', qty: '0' },
    { name: 'White', qty: '0' },
    { name: '', qty: '0' },
    { name: '', qty: '0' },
    { name: '', qty: '0' },
    { name: '', qty: '0' },
    { name: '', qty: '0' },
    { name: '', qty: '0' },
    { name: '', qty: '0' },
    { name: '', qty: '0' },
    { name: '', qty: '0' }
  ]);

  const [transferOriginSite, setTransferOriginSite] = useState(SITES[0]);
  const [transferDestinationType, setTransferDestinationType] = useState('MEHERADA'); // 'MEHERADA', 'SITE_TO_SITE', 'WAJAALE'
  const [transferDestinationSite, setTransferDestinationSite] = useState(SPECIAL_HUB); 
  const [transferProduct, setTransferProduct] = useState(null);
  const [transferColor, setTransferColor] = useState('No Color');
  const [transferQty, setTransferQty] = useState('');

  // CSV Spreadsheet Pasting State (Removed SKU Column reference)
  const [csvText, setCsvText] = useState('');

  // Dynamic Wednesday State Tracker
  const [isWednesdayNight, setIsWednesdayNight] = useState(false);

  // Monitor Wednesday Night dynamic reminder parameters
  useEffect(() => {
    const checkWednesdayNight = () => {
      const now = new Date();
      const isWednesday = now.getDay() === 3; // Wednesday is index 3
      const isNight = now.getHours() >= 17; // After 5:00 PM (17:00) is night
      setIsWednesdayNight(isWednesday && isNight);
    };

    checkWednesdayNight();
    const interval = setInterval(checkWednesdayNight, 60000); // Re-evaluate every minute
    return () => clearInterval(interval);
  }, []);

  // Keyboard accessibility to close product detail view
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedProduct(null);
        setEditingProduct(null);
        setShowProfileModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Synchronizers to local storage
  useEffect(() => {
    localStorage.setItem('sam_light_products_v5', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('sam_light_transactions_v5', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('sam_users_list_v5', JSON.stringify(usersList));
  }, [usersList]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('sam_current_user_v5', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('sam_current_user_v5');
    }
  }, [currentUser]);

  // Adjust destination default state when routing category changes
  useEffect(() => {
    if (transferDestinationType === 'MEHERADA') {
      setTransferDestinationSite(SPECIAL_HUB);
    } else if (transferDestinationType === 'SITE_TO_SITE') {
      const fallbackSite = SITES.find(s => s !== transferOriginSite) || SITES[0];
      setTransferDestinationSite(fallbackSite);
    } else if (transferDestinationType === 'WAJAALE') {
      setTransferDestinationSite(WAJAALE_SITES[0]);
    }
  }, [transferDestinationType, transferOriginSite]);

  const getDeviceTimestamp = () => {
    const now = new Date();
    const pad = (num) => String(num).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  };

  // User Notification feedback
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const triggerCustomConfirm = (message, onConfirm) => {
    setCustomConfirmModal({ message, onConfirm });
  };

  const closeConfirmModal = () => {
    setCustomConfirmModal(null);
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    if (!authEmail || !authPassword) {
      showToast("Please provide both email and password key.", "error");
      return;
    }

    if (authMode === 'login') {
      const userMatch = usersList.find(u => u.email.toLowerCase() === authEmail.toLowerCase().trim() && u.password === authPassword);
      if (!userMatch) {
        showToast("Invalid Credentials. Please enter the correct passcode.", "error");
        return;
      }
      if (!userMatch.approved) {
        showToast("Authorization Pending. Contact Administrator Abdizamed Abdi.", "error");
        return;
      }
      setCurrentUser(userMatch);
      showToast(`Welcome back, ${userMatch.name}!`);
    } else {
      const userExists = usersList.some(u => u.email.toLowerCase() === authEmail.toLowerCase().trim());
      if (userExists) {
        showToast("Email already exists. Use sign in option.", "error");
        return;
      }

      const isFirstUser = usersList.length === 0;
      const newUser = {
        email: authEmail.toLowerCase().trim(),
        password: authPassword,
        name: authName || "Warehouse Clerk",
        role: isFirstUser ? "Admin" : "Staff",
        approved: isFirstUser ? true : false 
      };

      setUsersList([...usersList, newUser]);
      
      if (isFirstUser) {
        setCurrentUser(newUser);
        showToast("First Master Admin initialized securely!");
      } else {
        showToast("Terminal Request Sent! Wait for Abdizamed Abdi to approve.", "info");
        setAuthMode('login');
      }
    }

    setAuthEmail('');
    setAuthPassword('');
    setAuthName('');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedProduct(null);
    showToast("Terminal session closed successfully.");
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (!newPasswordValue.trim()) {
      showToast("Passcode value cannot be empty.", "error");
      return;
    }

    const updatedUsers = usersList.map(u => {
      if (u.email.toLowerCase() === currentUser.email.toLowerCase()) {
        return { ...u, password: newPasswordValue.trim() };
      }
      return u;
    });

    setUsersList(updatedUsers);
    setCurrentUser({ ...currentUser, password: newPasswordValue.trim() });
    setShowProfileModal(false);
    setNewPasswordValue('');
    showToast("Secure key updated successfully!");
  };

  const approveUser = (email) => {
    setUsersList(usersList.map(u => u.email === email ? { ...u, approved: true } : u));
    showToast("Authorized user clearance granted.");
  };

  const deleteUser = (email) => {
    if (email === "abdizametabdi@gmail.com") {
      showToast("Default Master Admin cannot be removed.", "error");
      return;
    }
    triggerCustomConfirm("Revoke terminal access for this staff member?", () => {
      setUsersList(usersList.filter(u => u.email !== email));
      showToast("Clearance revoked successfully.");
    });
  };

  const handleStockAdjustment = (e) => {
    e.preventDefault();
    if (!selectedProduct) return;

    const qtyVal = parseFloat(adjustQty);
    if (isNaN(qtyVal) || qtyVal <= 0) {
      showToast("Please input a valid quantity.", "error");
      return;
    }

    const colorName = selectedProduct.hasColors ? selectedColorForAction : "No Color";

    if (adjustmentType === 'OUT') {
      if (selectedProduct.hasColors) {
        const availableColorQty = selectedProduct.colors[colorName] || 0;
        if (availableColorQty < qtyVal) {
          showToast(`Insufficient quantity of ${colorName}! Current stock: ${availableColorQty}`, "error");
          return;
        }
      } else if (selectedProduct.totalQuantity < qtyVal) {
        showToast(`Deduction exceeds total available stock! (${selectedProduct.totalQuantity} left)`, "error");
        return;
      }
    }

    const updatedProducts = products.map(p => {
      if (p.id === selectedProduct.id) {
        let updatedColors = { ...p.colors };
        let newTotal = p.totalQuantity;

        if (p.hasColors) {
          const currentAmount = updatedColors[colorName] || 0;
          updatedColors[colorName] = adjustmentType === 'IN' 
            ? currentAmount + qtyVal 
            : currentAmount - qtyVal;
          newTotal = Object.values(updatedColors).reduce((sum, item) => sum + item, 0);
        } else {
          newTotal = adjustmentType === 'IN' ? p.totalQuantity + qtyVal : p.totalQuantity - qtyVal;
        }

        const res = { ...p, colors: updatedColors, totalQuantity: newTotal };
        setSelectedProduct(res); 
        return res;
      }
      return p;
    });

    setProducts(updatedProducts);

    const newLog = {
      id: `tx-${Date.now()}`,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      type: adjustmentType,
      quantity: qtyVal,
      color: colorName,
      date: getDeviceTimestamp(),
      personnel: currentUser.name,
      site: selectedProduct.site
    };

    setTransactions([newLog, ...transactions]);
    setAdjustQty('');
    showToast(`Stock level adjusted: ${adjustmentType} ${qtyVal} units.`);
  };

  const handleSiteTransfer = (e) => {
    e.preventDefault();
    if (!transferProduct) {
      showToast("Select a product to initiate transit.", "error");
      return;
    }

    const tQty = parseFloat(transferQty);
    if (isNaN(tQty) || tQty <= 0) {
      showToast("Enter a valid positive transfer quantity.", "error");
      return;
    }

    if (transferOriginSite === transferDestinationSite) {
      showToast("Origin and destination storage sites cannot be identical.", "error");
      return;
    }

    const colorName = transferProduct.hasColors ? transferColor : "No Color";

    // 1. Verify Origin Stock availability
    if (transferProduct.hasColors) {
      const originColorStock = transferProduct.colors[colorName] || 0;
      if (originColorStock < tQty) {
        showToast(`Insufficient stock for color ${colorName} at ${transferOriginSite}! Only ${originColorStock} available.`, "error");
        return;
      }
    } else if (transferProduct.totalQuantity < tQty) {
      showToast(`Insufficient overall stock of ${transferProduct.name} at ${transferOriginSite}! Only ${transferProduct.totalQuantity} available.`, "error");
      return;
    }

    // 2. Process Origin Stock Deduction
    let updatedProducts = products.map(p => {
      if (p.id === transferProduct.id) {
        let updatedColors = { ...p.colors };
        let newTotal = p.totalQuantity;

        if (p.hasColors) {
          updatedColors[colorName] = (updatedColors[colorName] || 0) - tQty;
          newTotal = Object.values(updatedColors).reduce((sum, item) => sum + item, 0);
        } else {
          newTotal = p.totalQuantity - tQty;
        }
        return { ...p, colors: updatedColors, totalQuantity: newTotal };
      }
      return p;
    });

    // 3. Search or Instantiation at Destination Site by Product Name (No SKU used!)
    const destinationProductMatch = updatedProducts.find(
      p => p.name.toLowerCase().trim() === transferProduct.name.toLowerCase().trim() && p.site === transferDestinationSite
    );

    if (destinationProductMatch) {
      // Product exists at destination: update its quantity
      updatedProducts = updatedProducts.map(p => {
        if (p.id === destinationProductMatch.id) {
          let updatedColors = { ...p.colors };
          let newTotal = p.totalQuantity;

          if (p.hasColors) {
            updatedColors[colorName] = (updatedColors[colorName] || 0) + tQty;
            newTotal = Object.values(updatedColors).reduce((sum, item) => sum + item, 0);
          } else {
            newTotal = p.totalQuantity + tQty;
          }
          return { ...p, colors: updatedColors, totalQuantity: newTotal };
        }
        return p;
      });
    } else {
      // Instantiation of destination product clone
      const clonedId = `prod-clone-${Date.now()}`;
      let initialColors = {};
      if (transferProduct.hasColors) {
        // Prepare initial empty states for other colors and assign transfer qty to the active color
        Object.keys(transferProduct.colors).forEach(c => {
          initialColors[c] = c === colorName ? tQty : 0;
        });
      }

      const destinationProductClone = {
        ...transferProduct,
        id: clonedId,
        site: transferDestinationSite,
        totalQuantity: tQty,
        colors: initialColors,
        initialDate: getDeviceTimestamp().split(' ')[0],
        notes: `Auto-instantiated from transit batch. Origin source: ${transferProduct.site}`
      };
      updatedProducts.push(destinationProductClone);
    }

    setProducts(updatedProducts);

    // 4. Log transactions
    const logOutbound = {
      id: `tx-out-${Date.now()}`,
      productId: transferProduct.id,
      productName: transferProduct.name,
      type: "TRANSFER_OUT",
      quantity: tQty,
      color: colorName,
      date: getDeviceTimestamp(),
      personnel: currentUser.name,
      site: transferOriginSite,
      destination: transferDestinationSite
    };

    const logInbound = {
      id: `tx-in-${Date.now()}`,
      productId: destinationProductMatch ? destinationProductMatch.id : `prod-clone-${Date.now()}`,
      productName: transferProduct.name,
      type: "TRANSFER_IN",
      quantity: tQty,
      color: colorName,
      date: getDeviceTimestamp(),
      personnel: currentUser.name,
      site: transferDestinationSite,
      destination: transferOriginSite
    };

    setTransactions([logOutbound, logInbound, ...transactions]);
    setTransferQty('');
    setTransferProduct(null);
    showToast(`Inventory transit committed successfully!`);
  };

  const handleRegisterProduct = (e) => {
    e.preventDefault();
    if (!newName) {
      showToast("Product Description/Name parameter is mandatory.", "error");
      return;
    }

    let compiledColors = {};
    let calculatedTotal = 0;

    if (hasColorsSetup) {
      // Take only the visible color slots setup in creation panel
      colorInputs.slice(0, visibleColorsCount).forEach(col => {
        if (col.name.trim()) {
          const parsedVal = parseFloat(col.qty) || 0;
          compiledColors[col.name.trim()] = parsedVal;
          calculatedTotal += parsedVal;
        }
      });
    } else {
      calculatedTotal = parseFloat(newQty) || 0;
    }

    const finalImages = newImagesList.length > 0 ? newImagesList : ["https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=400"];

    const newProductRow = {
      id: `prod-${Date.now()}`,
      name: newName,
      category: newCategory || "General",
      unit: newUnit,
      site: newSite,
      initialDate: getDeviceTimestamp().split(' ')[0],
      hasColors: hasColorsSetup,
      colors: compiledColors,
      totalQuantity: calculatedTotal,
      minStock: parseFloat(newMinStock) || 0,
      notes: newNotes,
      images: finalImages
    };

    setProducts([newProductRow, ...products]);

    if (calculatedTotal > 0) {
      setTransactions([{
        id: `tx-init-${Date.now()}`,
        productId: newProductRow.id,
        productName: newProductRow.name,
        type: "IN",
        quantity: calculatedTotal,
        color: hasColorsSetup ? "Initial Colors Mix" : "No Color",
        date: getDeviceTimestamp(),
        personnel: currentUser.name,
        site: newSite
      }, ...transactions]);
    }

    setNewName('');
    setNewCategory('');
    setNewQty('0');
    setNewImagesList([]);
    setHasColorsSetup(false);
    setVisibleColorsCount(3); // Reset to default 3 visible
    
    // Reset Color State fields
    setColorInputs([
      { name: 'Red', qty: '0' },
      { name: 'Black', qty: '0' },
      { name: 'White', qty: '0' },
      { name: '', qty: '0' },
      { name: '', qty: '0' },
      { name: '', qty: '0' },
      { name: '', qty: '0' },
      { name: '', qty: '0' },
      { name: '', qty: '0' },
      { name: '', qty: '0' },
      { name: '', qty: '0' },
      { name: '', qty: '0' }
    ]);
    
    setActiveTab('inventory');
    showToast(`"${newName}" created in catalog database.`);
  };

  const openEditProduct = (p) => {
    setEditingProduct(p);
    setNewName(p.name);
    setNewCategory(p.category);
    setNewUnit(p.unit);
    setNewSite(p.site);
    setNewMinStock(String(p.minStock));
    setNewQty(String(p.totalQuantity));
    setNewNotes(p.notes || '');
    setNewImagesList(p.images || []);
    setHasColorsSetup(p.hasColors);
    
    if (p.hasColors && p.colors) {
      const activeEntries = Object.entries(p.colors);
      const activeCount = Math.max(activeEntries.length, 3);
      setVisibleColorsCount(Math.min(activeCount, 12)); // Make active counts visible
      
      const formattedColors = Array.from({ length: 12 }, (_, i) => {
        if (i < activeEntries.length) {
          return { name: activeEntries[i][0], qty: String(activeEntries[i][1]) };
        }
        return { name: '', qty: '0' };
      });
      setColorInputs(formattedColors);
    } else {
      setVisibleColorsCount(3);
      setColorInputs([
        { name: 'Red', qty: '0' },
        { name: 'Black', qty: '0' },
        { name: 'White', qty: '0' },
        { name: '', qty: '0' },
        { name: '', qty: '0' },
        { name: '', qty: '0' },
        { name: '', qty: '0' },
        { name: '', qty: '0' },
        { name: '', qty: '0' },
        { name: '', qty: '0' },
        { name: '', qty: '0' },
        { name: '', qty: '0' }
      ]);
    }
  };

  const handleUpdateProductSubmit = (e) => {
    e.preventDefault();
    if (!newName) {
      showToast("Specify a correct Name for this product.", "error");
      return;
    }

    let compiledColors = {};
    let calculatedTotal = 0;

    if (hasColorsSetup) {
      colorInputs.slice(0, visibleColorsCount).forEach(col => {
        if (col.name.trim()) {
          const parsedVal = parseFloat(col.qty) || 0;
          compiledColors[col.name.trim()] = parsedVal;
          calculatedTotal += parsedVal;
        }
      });
    } else {
      calculatedTotal = parseFloat(newQty) || 0;
    }

    const finalImages = newImagesList.length > 0 ? newImagesList : ["https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=400"];

    const updated = products.map(p => {
      if (p.id === editingProduct.id) {
        const result = {
          ...p,
          name: newName,
          category: newCategory,
          unit: newUnit,
          site: newSite,
          hasColors: hasColorsSetup,
          colors: compiledColors,
          totalQuantity: calculatedTotal,
          minStock: parseFloat(newMinStock) || 0,
          notes: newNotes,
          images: finalImages
        };
        // sync detailed view overlay in real time
        if (selectedProduct && selectedProduct.id === p.id) {
          setSelectedProduct(result);
        }
        return result;
      }
      return p;
    });

    setProducts(updated);
    setEditingProduct(null);
    showToast("Product parameters adjusted successfully!");
  };

  const handleCSVImport = (e) => {
    e.preventDefault();
    if (!csvText.trim()) return;

    try {
      const lines = csvText.trim().split('\n');
      const importedProducts = [];
      const newLogs = [];

      lines.forEach((line, idx) => {
        if (idx === 0 && line.toLowerCase().includes('name')) return; 
        const columns = line.split(',').map(c => c.trim());
        if (columns.length < 4) return; // Name, Site, Unit, Qty

        const [name, site, unit, initialQty, minStock, category] = columns;

        const finalSite = ALL_POSSIBLE_SITES.includes(site) ? site : SITES[0];
        const finalUnit = ['pcs', 'meters', 'cartons', 'bundles', 'rolls'].includes(unit?.toLowerCase()) ? unit.toLowerCase() : 'pcs';
        const finalQty = parseFloat(initialQty) || 0;
        const finalMin = parseFloat(minStock) || 0;

        const tempId = `prod-imp-${Date.now()}-${idx}`;

        importedProducts.push({
          id: tempId,
          name: name,
          category: category || "General",
          unit: finalUnit,
          site: finalSite,
          initialDate: getDeviceTimestamp().split(' ')[0],
          hasColors: false,
          colors: {},
          totalQuantity: finalQty,
          minStock: finalMin,
          notes: "Imported via Spreadsheet Workbook.",
          images: ["https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=400"]
        });

        if (finalQty > 0) {
          newLogs.push({
            id: `tx-imp-${Date.now()}-${idx}`,
            productId: tempId,
            productName: name,
            type: "IN",
            quantity: finalQty,
            color: "No Color",
            date: getDeviceTimestamp(),
            personnel: currentUser.name,
            site: finalSite
          });
        }
      });

      setProducts([...importedProducts, ...products]);
      setTransactions([...newLogs, ...transactions]);
      setCsvText('');
      setActiveTab('inventory');
      showToast(`${importedProducts.length} Items successfully imported from worksheet!`);
    } catch (err) {
      showToast("Pasted CSV syntax mismatch. Verify separating columns are commas.", "error");
    }
  };

  const triggerSimulatedPhoto = () => {
    const backupImages = [
      "https://images.unsplash.com/photo-1553413719-875871274712?auto=format&fit=crop&q=80&w=400",
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400",
      "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=400",
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=400",
      "https://images.unsplash.com/photo-1584184924103-e310d9dc85fc?auto=format&fit=crop&q=80&w=400"
    ];
    const pickedImage = backupImages[Math.floor(Math.random() * backupImages.length)];
    setNewImagesList([...newImagesList, pickedImage]);
    showToast("Visual snapshot committed to buffer list.");
  };

  const handleImageFileLocal = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImagesList([...newImagesList, reader.result]);
        showToast("Image tag appended to product payload.");
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImageFromList = (indexToRemove) => {
    setNewImagesList(newImagesList.filter((_, idx) => idx !== indexToRemove));
    showToast("Image asset removed.");
  };

  const removeProductCompletely = (id) => {
    triggerCustomConfirm("Wipe this record completely from the storage ledger? Quantity balances will be destroyed.", () => {
      setProducts(products.filter(p => p.id !== id));
      setSelectedProduct(null);
      showToast("Product deleted successfully.");
    });
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.hasColors && Object.keys(p.colors).some(c => c.toLowerCase().includes(searchQuery.toLowerCase())));
    const matchesSite = selectedSiteFilter === 'All' || p.site === selectedSiteFilter;
    return matchesSearch && matchesSite;
  });

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 font-sans selection:bg-red-500 selection:text-white">
        <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full border border-slate-200 text-slate-900">
          <div className="text-center space-y-3 mb-8">
            <div className="p-4 bg-red-100 rounded-full inline-block">
              <Building2 className="h-10 w-10 text-red-600" />
            </div>
            <h1 className="text-xl font-black uppercase tracking-wider text-slate-950">
              SICIID AW MUUSE COMPANY
            </h1>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">
              Secured Warehouse Terminal
            </p>
          </div>

          <div className="flex bg-slate-100 p-1.5 rounded-xl mb-6">
            <button
              onClick={() => setAuthMode('login')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                authMode === 'login' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setAuthMode('register')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                authMode === 'register' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500'
              }`}
            >
              Request Access
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === 'register' && (
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Siciid Aw Muuse"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-xs bg-slate-50 font-semibold focus:outline-none focus:border-red-500"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1">Company Google Email</label>
              <input
                type="email"
                required
                placeholder="e.g. abdizametabdi@gmail.com"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-xs bg-slate-50 font-semibold focus:outline-none focus:border-red-500"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1">Password Code</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-xs bg-slate-50 font-semibold focus:outline-none focus:border-red-500"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-colors shadow-lg shadow-red-600/15"
            >
              {authMode === 'login' ? 'Sign In Securely' : 'Submit Access Request'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 flex items-center gap-3 text-slate-400">
            <Smartphone className="h-5 w-5 text-red-600 shrink-0" />
            <p className="text-[10px] leading-relaxed text-slate-500">
              <strong>Device Lockout Protection:</strong> Security structures are enabled automatically. Unauthorized personnel cannot view database quantities.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-red-600 selection:text-white">
      
      {/* Dynamic Toast Indicators */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-5 py-4 rounded-xl shadow-2xl border transition-all duration-300 ${
          toast.type === 'error' 
            ? 'bg-red-50 border-red-200 text-red-950' 
            : 'bg-slate-950 text-white border-slate-800'
        }`}>
          {toast.type === 'error' ? <AlertTriangle className="h-5 w-5 text-red-600" /> : <CheckCircle className="h-5 w-5 text-emerald-400" />}
          <span className="text-xs font-black uppercase tracking-wider">{toast.message}</span>
        </div>
      )}

      {/* Main Premium Navbar Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-6 py-4 flex flex-col lg:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-red-600 text-white rounded-xl shadow-md">
            <Building2 className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-slate-950 uppercase">
              SICIID AW MUUSE COMPANY
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
              <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest">
                Multi-Site Intelligent Stock Terminal
              </p>
            </div>
          </div>
        </div>

        {/* User Session status */}
        <div className="flex items-center gap-3 bg-slate-100 px-3.5 py-1.5 rounded-2xl border border-slate-200">
          <div className="text-right">
            <span className="block text-[11px] font-black text-slate-900">{currentUser.name}</span>
            <span className="block text-[9px] text-red-600 font-bold uppercase tracking-wider">{currentUser.role} Role</span>
          </div>
          <div className="h-8 w-px bg-slate-200 mx-1"></div>
          
          <button
            onClick={() => setShowProfileModal(true)}
            className="p-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-600 transition-all text-xs flex items-center gap-1 font-bold"
            title="Update Admin Security Key"
          >
            <Edit2 className="h-3 w-3 text-red-600" />
            <span>Pass</span>
          </button>

          <button 
            onClick={handleLogout}
            title="Log Out Terminal"
            className="p-1.5 bg-white border border-slate-200 hover:bg-red-50 rounded-lg text-slate-600 hover:text-red-600 transition-all"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">

        {/* Dynamic Wednesday Audit WhatsApp reminder notification section */}
        {isWednesdayNight && (
          <div className="p-4 rounded-2xl border bg-amber-50 border-amber-300 shadow-lg shadow-amber-500/5 animate-pulse flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl mt-0.5 bg-amber-200 text-amber-900">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-900 font-extrabold">
                    ⚠️ WEDNESDAY NIGHT AUDIT PROTOCOL
                  </span>
                  <span className="bg-red-600 text-white text-[9px] px-1.5 py-0.5 rounded font-black tracking-widest uppercase">ACTIVE</span>
                </div>
                <p className="text-xs leading-relaxed mt-1 font-bold text-amber-955">
                  Siciid Aw Muuse Operator Reminder: Send a quick coordination update to our **WhatsApp team message group** tonight. This ensures all warehouse teams arrive early tomorrow morning to physically verify storage balances.
                </p>
              </div>
            </div>
            <a
              href="https://wa.me/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider shadow-sm flex items-center gap-2 whitespace-nowrap transition-all bg-amber-600 hover:bg-amber-700 text-white"
            >
              <span>Send WhatsApp Message</span>
              <ChevronRight className="h-4 w-4" />
            </a>
          </div>
        )}

        {/* Daily Advisor Info Box */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div className="flex gap-3">
            <Info className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-slate-900">Operator Assistant Advice</p>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Logistics are highly integrated. Items can be dispatched directly to Wajaale warehouses, Site-to-Site, or routed instantly to the central daily retail point: <strong>{SPECIAL_HUB}</strong>.
              </p>
            </div>
          </div>
          <div className="text-xs font-bold text-slate-500 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl whitespace-nowrap">
            🕒 Active Date: {getDeviceTimestamp().split(' ')[0]}
          </div>
        </div>

        {/* Filter Bar & Navigator */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
            
            {/* Real-time search (SKU lookup references completely removed) */}
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="h-5 w-5 text-red-600" />
              </div>
              <input 
                type="text"
                placeholder="Search catalog instantly by Product Description Name or Color variant..."
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-red-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-950"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Navigation tabs */}
            <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
              <button 
                onClick={() => setActiveTab('inventory')}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'inventory' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-850'
                }`}
              >
                <Package className="h-4 w-4 text-red-600" />
                <span>Goods List</span>
              </button>

              <button 
                onClick={() => setActiveTab('transfers')}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'transfers' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-855'
                }`}
              >
                <Truck className="h-4 w-4 text-red-600" />
                <span>Transit Dispatch</span>
              </button>

              <button 
                onClick={() => setActiveTab('ledger')}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'ledger' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-855'
                }`}
              >
                <Clock className="h-4 w-4 text-red-600" />
                <span>Logs History</span>
              </button>

              <button 
                onClick={() => setActiveTab('bulk-import')}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'bulk-import' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-855'
                }`}
              >
                <FileSpreadsheet className="h-4 w-4 text-red-600" />
                <span>Spreadsheet</span>
              </button>

              {currentUser.role === 'Admin' && (
                <button 
                  onClick={() => setActiveTab('admin-users')}
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    activeTab === 'admin-users' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  <Users className="h-4 w-4 text-red-600" />
                  <span>Authorize Staff</span>
                </button>
              )}

              <button 
                onClick={() => {
                  setNewSite(SITES[0]);
                  setNewImagesList([]);
                  setActiveTab('add-item');
                }}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'add-item' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-550'
                }`}
              >
                <Plus className="h-4 w-4" />
                <span>Register Item</span>
              </button>
            </div>

          </div>

          {/* Quick Filter Sites Segment */}
          <div className="border-t border-slate-100 pt-3 flex flex-wrap items-center gap-2">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest mr-2">Warehouses Filter:</span>
            <button
              onClick={() => setSelectedSiteFilter('All')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                selectedSiteFilter === 'All'
                  ? 'bg-red-50 text-red-600 border-red-200'
                  : 'bg-white text-slate-500 border-slate-200 hover:text-slate-900'
              }`}
            >
              All Storage Locations ({ALL_POSSIBLE_SITES.length})
            </button>
            {ALL_POSSIBLE_SITES.map((site) => (
              <button
                key={site}
                onClick={() => setSelectedSiteFilter(site)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                  selectedSiteFilter === site
                    ? 'bg-red-50 text-red-600 border-red-200'
                    : 'bg-white text-slate-500 border-slate-200 hover:text-slate-900'
                }`}
              >
                {site}
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: GOODS CATALOG LIST */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            {filteredProducts.length === 0 ? (
              <div className="bg-slate-50 p-16 text-center rounded-3xl border border-dashed border-slate-200 max-w-lg mx-auto">
                <Package className="h-12 w-12 text-slate-350 mx-auto mb-3" />
                <h4 className="font-bold text-slate-900 text-sm uppercase">Item Not Discovered</h4>
                <p className="text-xs text-slate-500 mt-2">
                  No registered product match was found in the database. Use Excel sheets to load initial stocks.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProducts.map((p) => {
                  const isLow = p.totalQuantity <= p.minStock;
                  const firstImg = p.images && p.images.length > 0 ? p.images[0] : "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=400";
                  
                  return (
                    <div
                      key={p.id}
                      onClick={() => {
                        setSelectedProduct(p);
                        setDetailCarouselIndex(0);
                        setSelectedColorForAction(p.hasColors ? Object.keys(p.colors)[0] || 'No Color' : 'No Color');
                      }}
                      className="group bg-white rounded-3xl border border-slate-200 hover:border-red-350 transition-all cursor-pointer overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md"
                    >
                      {/* Product Visual */}
                      <div className="relative aspect-video bg-slate-100 overflow-hidden">
                        <img 
                          src={firstImg} 
                          alt={p.name} 
                          className="w-full h-full object-cover transition-transform duration-350 group-hover:scale-105"
                        />
                        
                        {/* Multiple Images Indicator Badge */}
                        {p.images && p.images.length > 1 && (
                          <div className="absolute top-2 left-2 bg-slate-950/80 text-white px-2 py-0.5 rounded-lg text-[9px] font-bold">
                            📸 {p.images.length} Photos
                          </div>
                        )}

                        {/* Storage Site Overlay Tag */}
                        <div className="absolute bottom-2 left-2 right-2 bg-white/95 backdrop-blur-sm px-2.5 py-1.5 rounded-xl border border-slate-100 flex items-center gap-1.5 shadow-sm">
                          <MapPin className="h-3.5 w-3.5 text-red-600 shrink-0" />
                          <span className="text-[10px] font-black text-slate-900 uppercase tracking-wide truncate">
                            {p.site}
                          </span>
                        </div>

                        {/* Metadata Tag details */}
                        <div className="absolute top-2 right-2 flex flex-col items-end gap-1">
                          <span className="px-2 py-0.5 bg-slate-900 text-white text-[9px] font-bold uppercase rounded-md tracking-wider">
                            {p.category}
                          </span>
                          {isLow && (
                            <span className="px-2 py-0.5 bg-red-650 text-white text-[9px] font-extrabold rounded-md flex items-center gap-1">
                              ⚠️ LOW STOCK
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Info payload */}
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="text-sm font-extrabold text-slate-950 group-hover:text-red-600 transition-colors line-clamp-2">
                            {p.name}
                          </h3>
                        </div>

                        {/* Mini Color Table */}
                        {p.hasColors && p.colors && (
                          <div className="mt-3 p-2.5 bg-slate-50 rounded-xl border border-slate-150 text-[11px] space-y-1">
                            <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest block mb-1">Color Options:</span>
                            {Object.entries(p.colors).map(([col, val]) => (
                              <div key={col} className="flex justify-between font-bold text-slate-700">
                                <span>🎨 {col}</span>
                                <span>{val} {p.unit}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* General quantitative state */}
                        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                          <div>
                            <span className="block text-[9px] text-slate-400 font-bold uppercase">Total Stock Qty</span>
                            <span className={`text-base font-black ${isLow ? 'text-red-600' : 'text-slate-900'}`}>
                              {p.totalQuantity} <span className="text-xs font-semibold text-slate-400">{p.unit}</span>
                            </span>
                          </div>
                          
                          <span className="text-[10px] text-slate-550 font-bold bg-slate-50 border border-slate-200 px-2 py-1 rounded-md">
                            Min: {p.minStock} {p.unit}
                          </span>
                        </div>
                      </div>

                      {/* Interactive adjust visual indicator */}
                      <div className="p-3 bg-slate-50 border-t border-slate-150 text-xs text-slate-500 group-hover:text-red-600 font-bold transition-all flex items-center justify-between font-mono">
                        <span>✏️ MANAGE STOCK & VIEWS</span>
                        <ChevronRight className="h-4 w-4" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ADVANCED LOGISTICS TRANSIT */}
        {activeTab === 'transfers' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Directives logistical advisor */}
            <div className="lg:col-span-5 bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
              <div className="flex gap-3">
                <Truck className="h-6 w-6 text-red-600 shrink-0" />
                <div>
                  <h3 className="font-extrabold text-slate-950 text-base">Advanced Logistics Dispatch</h3>
                  <p className="text-xs text-slate-500 font-bold">Route inventory from Hargeisa Storage to central hubs or regional outlets</p>
                </div>
              </div>

              <div className="text-xs text-slate-600 leading-relaxed space-y-4">
                <div className="bg-white p-4 rounded-xl border border-slate-150 space-y-2">
                  <p className="font-black text-slate-900 uppercase text-[10px] tracking-wider">🌟 INTEGRATED LOGISTICS MODEL</p>
                  <p>Transiting stock from site-to-site handles everything dynamically based on **Product Name** match:</p>
                  <ul className="list-disc pl-5 space-y-1 text-slate-555 font-medium">
                    <li><strong>Origin Deduction:</strong> Stock is safely deducted at the origin site.</li>
                    <li><strong>Automatic Integration:</strong> If the target site already has a matching Product Name, its stock is automatically increased. If not, a matching record clone is instantiated immediately!</li>
                  </ul>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-white p-3 rounded-xl border border-slate-200 text-center">
                    <span className="block font-black text-slate-950 text-xs">{SPECIAL_HUB}</span>
                    <span className="text-[10px] text-red-650 font-bold uppercase tracking-widest block mt-1">Daily Retail Hub</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 text-center">
                    <span className="block font-black text-slate-900 text-xs">Wajaale Outlets</span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block mt-1">W-SITE1 to SITE4</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Input routing forms */}
            <form onSubmit={handleSiteTransfer} className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
              <h3 className="font-extrabold text-slate-950 text-base">New Inter-Site Transit Order</h3>

              {/* Step 1: Selection of origin */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-550 uppercase mb-1">Select Dispatch Origin Site</label>
                  <select 
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500"
                    value={transferOriginSite}
                    onChange={(e) => {
                      setTransferOriginSite(e.target.value);
                      setTransferProduct(null); // Reset selection
                    }}
                  >
                    {SITES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                {/* Step 2: Product matching selection */}
                <div>
                  <label className="block text-xs font-bold text-slate-550 uppercase mb-1">Product to Transit</label>
                  <select
                    required
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500"
                    onChange={(e) => {
                      const match = products.find(p => p.id === e.target.value);
                      setTransferProduct(match || null);
                      if (match && match.hasColors) {
                        setTransferColor(Object.keys(match.colors)[0] || 'No Color');
                      } else {
                        setTransferColor('No Color');
                      }
                    }}
                    value={transferProduct ? transferProduct.id : ""}
                  >
                    <option value="">-- Choose items available at {transferOriginSite} --</option>
                    {products
                      .filter(p => p.site === transferOriginSite)
                      .map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name} [Balance: {p.totalQuantity} {p.unit}]
                        </option>
                      ))
                    }
                  </select>
                </div>
              </div>

              {/* Step 3: Specific Routing Category */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-550 uppercase mb-1">Logistics Destination Category</label>
                <div className="grid grid-cols-3 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setTransferDestinationType('MEHERADA')}
                    className={`py-2 text-[11px] font-black rounded-lg transition-all ${
                      transferDestinationType === 'MEHERADA' ? 'bg-white text-red-600 shadow-sm font-black' : 'text-slate-500'
                    }`}
                  >
                    To {SPECIAL_HUB}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransferDestinationType('SITE_TO_SITE')}
                    className={`py-2 text-[11px] font-black rounded-lg transition-all ${
                      transferDestinationType === 'SITE_TO_SITE' ? 'bg-white text-slate-950 shadow-sm font-black' : 'text-slate-500'
                    }`}
                  >
                    Hargeisa Site to Site
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransferDestinationType('WAJAALE')}
                    className={`py-2 text-[11px] font-black rounded-lg transition-all ${
                      transferDestinationType === 'WAJAALE' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    To Wajaale Regional
                  </button>
                </div>
              </div>

              {/* Step 4: Choose destination specific location based on category selection */}
              <div>
                <label className="block text-xs font-bold text-slate-550 uppercase mb-1">Exact Destination Warehouse Location</label>
                {transferDestinationType === 'MEHERADA' ? (
                  <div className="p-3 bg-red-50 text-red-650 border border-red-200 rounded-xl font-black text-xs uppercase text-center font-mono">
                    📍 {SPECIAL_HUB}
                  </div>
                ) : transferDestinationType === 'SITE_TO_SITE' ? (
                  <select 
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none"
                    value={transferDestinationSite}
                    onChange={(e) => setTransferDestinationSite(e.target.value)}
                  >
                    {SITES.filter(s => s !== transferOriginSite).map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                ) : (
                  <select 
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none"
                    value={transferDestinationSite}
                    onChange={(e) => setTransferDestinationSite(e.target.value)}
                  >
                    {WAJAALE_SITES.map(w => (
                      <option key={w} value={w}>{w}</option>
                    ))}
                  </select>
                )}
              </div>

              {/* Step 5: Colors handling dynamically */}
              {transferProduct && transferProduct.hasColors && (
                <div>
                  <label className="block text-xs font-bold text-slate-550 uppercase mb-1">Select Color variant</label>
                  <select
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500"
                    value={transferColor}
                    onChange={(e) => setTransferColor(e.target.value)}
                  >
                    {Object.entries(transferProduct.colors).map(([color, val]) => (
                      <option key={color} value={color}>{color} ({val} {transferProduct.unit} available)</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Step 6: Transit Quantity */}
              <div>
                <label className="block text-xs font-bold text-slate-550 uppercase mb-1">Transit Quantity Volume</label>
                <input
                  type="number"
                  step="any"
                  required
                  placeholder="e.g. 100"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none"
                  value={transferQty}
                  onChange={(e) => setTransferQty(e.target.value)}
                />
              </div>

              {/* Reactive transfer summary */}
              {transferProduct && (
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-650 font-semibold">
                  🚚 <strong>Transit Routing Intent:</strong> Dispatching <span className="text-red-650 font-black">{transferQty || "0"}</span> {transferProduct.unit} of <span className="text-slate-900 font-bold">"{transferProduct.name}"</span> ({transferProduct.hasColors ? transferColor : 'No Color'}) from <span className="font-bold text-slate-900">{transferOriginSite}</span> to <span className="font-bold text-slate-900">{transferDestinationSite}</span>.
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-slate-950 hover:bg-slate-900 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md transition-colors"
              >
                Execute Inter-Site Logistical Dispatch
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: BULK SHEET WORKBOOK IMPORT */}
        {activeTab === 'bulk-import' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
              <div className="flex gap-2.5 items-center">
                <FileSpreadsheet className="h-6 w-6 text-red-600" />
                <h3 className="font-extrabold text-slate-950 text-base">Bulk Excel Loader</h3>
              </div>
              <p className="text-xs text-slate-505 leading-relaxed font-bold">
                Paste export columns directly from Excel sheets to fast-track beginning storage counts. (The SKU field has been removed to match your workbook).
              </p>

              <div className="p-3 bg-white rounded-xl border border-slate-200 text-[10px] font-mono text-slate-750">
                <span className="block font-bold text-slate-950 uppercase mb-1">Delimited column syntax (Commas):</span>
                Product Name, Site, Unit, Initial Qty, Min Stock, Category
              </div>

              <textarea 
                readOnly
                rows="3"
                className="w-full p-2 bg-white border border-slate-200 rounded text-[10px] font-mono text-slate-450 focus:outline-none"
                value={`Luxury Silk Textile, SITE 1 (DHEXE), meters, 120.50, 40, Textiles
Standard PVC Pipes, SITE 3 (DARUURAHA), pcs, 300, 100, Hardware`}
              />
              
              <div className="bg-red-50 p-3 rounded-xl border border-red-100 text-xs text-slate-750 font-medium">
                💡 <strong>Multi-Packaging Options:</strong> You can load values in pieces, meters, cartons, bundles, or rolls via the 'Unit' column in your sheet!
              </div>
            </div>

            <form onSubmit={handleCSVImport} className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <h3 className="font-extrabold text-slate-950 text-base">Paste spreadsheet workbook rows</h3>
              <textarea
                rows="8"
                placeholder="Example: Luxury Silk Textile, SITE 1 (DHEXE), meters, 120.50, 40, Textiles"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 placeholder:text-slate-350 focus:outline-none focus:border-red-500"
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
              />
              <button
                type="submit"
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase rounded-xl shadow-md"
              >
                Process Spreadsheet Intake
              </button>
            </form>
          </div>
        )}

        {/* TAB 4: PRIVILEGED STAFF PERMISSIONS */}
        {activeTab === 'admin-users' && currentUser.role === 'Admin' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-5 bg-slate-50 border-b border-slate-200">
              <h3 className="font-black text-slate-950 text-base flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-red-600" /> Authorized System Users
              </h3>
              <p className="text-xs text-slate-500">Siciid Aw Muuse primary administration console. Grant or restrict operational access.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-500 uppercase tracking-wider font-extrabold border-b border-slate-200">
                  <tr>
                    <th className="p-4">Staff Name</th>
                    <th className="p-4">Email Address</th>
                    <th className="p-4">Assigned Role</th>
                    <th className="p-4">Approved Status</th>
                    <th className="p-4">Control parameters</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150">
                  {usersList.map(u => (
                    <tr key={u.email} className="hover:bg-slate-50/50">
                      <td className="p-4 font-bold text-slate-950">{u.name}</td>
                      <td className="p-4 text-slate-505 font-mono">{u.email}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border ${
                          u.role === 'Admin' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-4 font-semibold">
                        {u.approved ? (
                          <span className="text-emerald-600">Approved Access ✅</span>
                        ) : (
                          <span className="text-amber-600">Pending Authorization 🕒</span>
                        )}
                      </td>
                      <td className="p-4 space-x-2">
                        {!u.approved && (
                          <button
                            type="button"
                            onClick={() => approveUser(u.email)}
                            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-lg uppercase text-[9px]"
                          >
                            Approve
                          </button>
                        )}
                        {u.email !== 'abdizametabdi@gmail.com' && (
                          <button
                            type="button"
                            onClick={() => deleteUser(u.email)}
                            className="px-2.5 py-1.5 bg-red-100 hover:bg-red-200 text-red-600 font-extrabold rounded-lg uppercase text-[9px]"
                          >
                            Revoke Access
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: INDIVIDUAL ITEM REGISTRATION */}
        {activeTab === 'add-item' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Multiple images layout selection */}
            <div className="lg:col-span-4 bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
              <div>
                <h3 className="font-extrabold text-slate-950 text-sm">Product Tag Pictures</h3>
                <p className="text-xs text-slate-500 font-medium">Provide photos of sealed factories, packing lists, and inside items.</p>
              </div>

              {newImagesList.length > 0 ? (
                <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto p-1 bg-slate-100 rounded-xl">
                  {newImagesList.map((imgUrl, idx) => (
                    <div key={idx} className="relative aspect-video rounded-lg overflow-hidden border border-slate-200 bg-white">
                      <img src={imgUrl} alt={`Captured ${idx}`} className="w-full h-full object-cover" />
                      <button 
                        type="button"
                        onClick={() => removeImageFromList(idx)}
                        className="absolute top-1 right-1 p-1 bg-white/90 rounded-full text-red-650 shadow-sm hover:bg-red-50"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <span className="absolute bottom-1 left-1 bg-black/60 text-white px-1 py-0.5 rounded text-[8px] font-bold">
                        Tag {idx + 1}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="aspect-video bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col items-center justify-center p-4 text-center">
                  <Camera className="h-8 w-8 text-slate-400 mb-2" />
                  <span className="block text-xs font-bold text-slate-950">No Images Attached</span>
                  <p className="text-[10px] text-slate-400 mt-1">Capture factory seal pics, packaging references, etc.</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={triggerSimulatedPhoto}
                  className="py-2.5 bg-slate-950 hover:bg-slate-900 text-white font-black text-[10px] rounded-lg flex items-center justify-center gap-1.5"
                >
                  <Camera className="h-4 w-4" /> Capture Tag
                </button>

                <label className="py-2.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-900 font-black text-[10px] rounded-lg flex items-center justify-center gap-1.5 cursor-pointer">
                  <Upload className="h-4 w-4 text-red-650" /> Add File
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageFileLocal} />
                </label>
              </div>
            </div>

            {/* Main creation setup form (Completely SKU-free setup) */}
            <form onSubmit={handleRegisterProduct} className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <h3 className="font-extrabold text-slate-950 text-base">Register Beginning Stock Details</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-550 uppercase mb-1">Product Description/Good Name *</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Premium Cotton Textiles Fabric Rolls"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-550 uppercase mb-1">Warehouse Location *</label>
                  <select 
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none"
                    value={newSite}
                    onChange={(e) => setNewSite(e.target.value)}
                  >
                    {ALL_POSSIBLE_SITES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-550 uppercase mb-1">Category tag</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Textiles, Hardware"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                  />
                </div>

                {/* Packaging & Unit selection with Pieces, Meters, Cartons, Bundles, and Rolls */}
                <div>
                  <label className="block text-xs font-bold text-slate-550 uppercase mb-1">Unit of measure *</label>
                  <select
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                  >
                    <option value="pcs">Pieces (pcs)</option>
                    <option value="meters">Meters (meters)</option>
                    <option value="cartons">Cartons (karton)</option>
                    <option value="bundles">Bundles (xidhmo)</option>
                    <option value="rolls">Rolls (duub)</option>
                  </select>
                </div>
              </div>

              {/* Dynamic Color Breakdown Engine with limit to 12 colors (Option 4-12 hidden until clicked) */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="block text-xs font-black text-slate-900">Are there style / color variants for this product?</span>
                    <span className="block text-[10px] text-slate-500">Separates inventories into targeted colors.</span>
                  </div>
                  <input 
                    type="checkbox"
                    className="h-5 w-5 rounded border-slate-350 text-red-650 focus:ring-0"
                    checked={hasColorsSetup}
                    onChange={(e) => setHasColorsSetup(e.target.checked)}
                  />
                </div>

                {hasColorsSetup ? (
                  <div className="space-y-3 border-t border-slate-200 pt-3">
                    <span className="block text-[9px] text-slate-400 font-extrabold uppercase tracking-widest">Setup Beginning Stock by Color</span>
                    
                    {colorInputs.slice(0, visibleColorsCount).map((item, idx) => (
                      <div key={idx} className="flex gap-2 items-center transition-all duration-300">
                        <span className="w-16 text-xs font-bold text-slate-655">Color {idx+1}:</span>
                        <input 
                          type="text"
                          required
                          placeholder="Color tag"
                          className="flex-1 p-2 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                          value={item.name}
                          onChange={(e) => {
                            const updated = [...colorInputs];
                            updated[idx].name = e.target.value;
                            setColorInputs(updated);
                          }}
                        />
                        <input 
                          type="number"
                          step="any"
                          required
                          placeholder="Qty"
                          className="w-24 p-2 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                          value={item.qty}
                          onChange={(e) => {
                            const updated = [...colorInputs];
                            updated[idx].qty = e.target.value;
                            setColorInputs(updated);
                          }}
                        />
                      </div>
                    ))}

                    {/* Highly responsive add trigger revealing index 4 through 12 sequentially */}
                    {visibleColorsCount < 12 ? (
                      <button
                        type="button"
                        onClick={() => setVisibleColorsCount(prev => prev + 1)}
                        className="mt-2 text-xs font-black text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg inline-flex items-center gap-1 transition-all"
                      >
                        + Add Color Option ({visibleColorsCount + 1}/12)
                      </button>
                    ) : (
                      <span className="block text-[10px] text-emerald-600 font-black uppercase tracking-wider">
                        ✓ All 12 color variants active and accessible
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="pt-2 border-t border-slate-200">
                    <label className="block text-xs font-bold text-slate-550 uppercase mb-1">Beginning Stock Qty *</label>
                    <input 
                      type="number" 
                      step="any"
                      placeholder="e.g. 100"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                      value={newQty}
                      onChange={(e) => setNewQty(e.target.value)}
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-550 uppercase mb-1">Minimum Alarm stock (Low Warnings)</label>
                  <input 
                    type="number" 
                    step="any"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                    value={newMinStock}
                    onChange={(e) => setNewMinStock(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-550 uppercase mb-1">Handling Notes / Remarks</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Keep away from humidity"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-colors shadow-lg shadow-red-600/15"
              >
                Register & Commit to storage ledger
              </button>
            </form>
          </div>
        )}

        {/* TAB 6: LEDGER TRANSACTIONS HISTORY */}
        {activeTab === 'ledger' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-slate-950 text-sm">Action Logs ledger</h3>
                <p className="text-[11px] text-slate-550">Every single storage transaction log sorted chronologically</p>
              </div>
            </div>

            {transactions.length === 0 ? (
              <div className="p-16 text-center text-slate-405">
                <Clock className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-bold uppercase">No records registered.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-505 uppercase font-black border-b border-slate-200">
                    <tr>
                      <th className="p-4">Timestamp Reading</th>
                      <th className="p-4">Item Name</th>
                      <th className="p-4">Site Location</th>
                      <th className="p-4">Shift type</th>
                      <th className="p-4">Color profile</th>
                      <th className="p-4">Quantity shift</th>
                      <th className="p-4">Clearance officer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 text-slate-700">
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50/50">
                        <td className="p-4 font-mono text-slate-505">{tx.date}</td>
                        <td className="p-4 font-bold text-slate-900">{tx.productName}</td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-900 font-bold rounded border border-slate-200 text-[10px]">
                            {tx.site}
                          </span>
                        </td>
                        <td className="p-4">
                          {tx.type === 'IN' && <span className="text-emerald-700 bg-emerald-50 border border-emerald-100 font-bold px-2 py-0.5 rounded text-[10px]">STOCK IN</span>}
                          {tx.type === 'OUT' && <span className="text-red-650 bg-red-50 border border-red-100 font-bold px-2 py-0.5 rounded text-[10px]">STOCK OUT</span>}
                          {tx.type === 'TRANSFER_OUT' && <span className="text-amber-700 bg-amber-50 border border-amber-100 font-bold px-2 py-0.5 rounded text-[10px]">TRANSIT DISPATCH → {tx.destination}</span>}
                          {tx.type === 'TRANSFER_IN' && <span className="text-blue-700 bg-blue-50 border border-blue-100 font-bold px-2 py-0.5 rounded text-[10px]">TRANSIT RECEIVE ← {tx.destination}</span>}
                        </td>
                        <td className="p-4 font-semibold text-slate-800">{tx.color}</td>
                        <td className="p-4 font-black font-mono text-slate-900">
                          {(tx.type === 'IN' || tx.type === 'TRANSFER_IN') ? '+' : '-'}{tx.quantity}
                        </td>
                        <td className="p-4 font-semibold">{tx.personnel}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </main>

      {/* OVERLAY: PRODUCT DETAILED PROFILE OVERVIEW VIEW */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm p-4 overflow-y-auto flex items-center justify-center">
          <div className="bg-white max-w-2xl w-full rounded-3xl border border-slate-200 overflow-hidden shadow-2xl">
            
            {/* Top Interactive Navigation and Command Bar inside modal */}
            <div className="bg-white border-b border-slate-100 px-6 py-3 flex items-center justify-between">
              <button 
                onClick={() => setSelectedProduct(null)}
                className="flex items-center gap-1 text-xs font-black uppercase text-slate-505 hover:text-red-600 transition-colors"
                title="Return to list catalog"
              >
                <ChevronLeft className="h-4 w-4 stroke-[3]" />
                <span>← Back to Catalog</span>
              </button>
              
              <div className="flex items-center gap-2">
                <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-1 rounded">Escape Key Closes</span>
                <button 
                  onClick={() => setSelectedProduct(null)}
                  className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-900 rounded-lg transition-all"
                  title="Close and return"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Swiper Interactive slideshow container */}
            <div className="relative aspect-video bg-slate-955">
              {selectedProduct.images && selectedProduct.images.length > 0 ? (
                <img 
                  src={selectedProduct.images[detailCarouselIndex]} 
                  alt={selectedProduct.name} 
                  className="w-full h-full object-cover transition-all duration-300" 
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
                  <Camera className="h-12 w-12" />
                </div>
              )}

              {/* Slider Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-black/30 pointer-events-none"></div>

              {/* Slider controller arrows */}
              {selectedProduct.images && selectedProduct.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDetailCarouselIndex(prev => prev === 0 ? selectedProduct.images.length - 1 : prev - 1);
                    }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 p-2 rounded-full text-slate-900 hover:bg-white shadow border border-slate-150 transition-all z-30"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDetailCarouselIndex(prev => prev === selectedProduct.images.length - 1 ? 0 : prev + 1);
                    }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 p-2 rounded-full text-slate-900 hover:bg-white shadow border border-slate-150 transition-all z-30"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>

                  {/* Dot navigation controls */}
                  <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-1.5 bg-black/50 px-3 py-1.5 rounded-full z-30">
                    {selectedProduct.images.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setDetailCarouselIndex(idx)}
                        className={`h-2 w-2 rounded-full transition-all ${
                          detailCarouselIndex === idx ? 'bg-red-500 scale-125' : 'bg-slate-350'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}

              <div className="absolute bottom-4 left-4 right-4 z-20 text-slate-955">
                <span className="px-2.5 py-0.5 bg-red-650 text-white text-[9px] font-black rounded uppercase tracking-wider mb-1 inline-block">
                  {selectedProduct.category}
                </span>
                <h2 className="text-lg md:text-xl font-black text-slate-950 leading-tight">{selectedProduct.name}</h2>
                <p className="text-xs text-slate-800 font-bold">Image {detailCarouselIndex + 1} of {selectedProduct.images ? selectedProduct.images.length : 1}</p>
              </div>
            </div>

            {/* Split functional frame: Details vs Adjustments */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Product specific info */}
              <div className="md:col-span-6 space-y-4">
                <div>
                  <span className="block text-[10px] text-slate-400 font-extrabold uppercase mb-1">STORAGE ASSIGNMENT</span>
                  <div className="p-3 bg-red-50 rounded-xl border border-red-100 text-xs text-red-650 font-extrabold flex items-center gap-1.5 uppercase font-mono">
                    <MapPin className="h-4 w-4" />
                    {selectedProduct.site}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                    <span className="block text-[9px] text-slate-400 font-bold uppercase">TOTAL STOCK</span>
                    <span className="text-base font-black text-slate-950 block mt-0.5">{selectedProduct.totalQuantity} {selectedProduct.unit}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                    <span className="block text-[9px] text-slate-400 font-bold uppercase">MIN STOCK ALARM</span>
                    <span className="text-base font-black text-red-655 block mt-0.5">{selectedProduct.minStock} {selectedProduct.unit}</span>
                  </div>
                </div>

                {/* Color styles breakdown */}
                {selectedProduct.hasColors && selectedProduct.colors && (
                  <div>
                    <span className="block text-[10px] text-slate-400 font-extrabold uppercase tracking-widest mb-1">Color Options:</span>
                    <div className="p-3 bg-slate-100 rounded-xl space-y-1">
                      {Object.entries(selectedProduct.colors).map(([col, val]) => (
                        <div key={col} className="flex justify-between text-xs font-bold text-slate-700">
                          <span>🎨 {col}</span>
                          <span>{val} {selectedProduct.unit}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <span className="block text-[10px] text-slate-405 font-bold uppercase mb-1">Handling Notes</span>
                  <p className="text-xs text-slate-655 bg-slate-50 p-3 rounded-lg border border-slate-200 leading-relaxed font-medium">
                    {selectedProduct.notes || "No handling requirements specified."}
                  </p>
                </div>

                {/* Control options */}
                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openEditProduct(selectedProduct)}
                    className="py-1.5 px-3 bg-slate-900 hover:bg-slate-850 text-white text-[10px] font-extrabold uppercase rounded-lg transition-colors flex items-center gap-1"
                  >
                    <Edit2 className="h-3.5 w-3.5 text-red-650" /> Modify Configuration
                  </button>

                  <button
                    type="button"
                    onClick={() => removeProductCompletely(selectedProduct.id)}
                    className="py-1.5 px-3 bg-red-50 hover:bg-red-100 text-red-650 border border-red-200 text-[10px] font-extrabold uppercase rounded-lg transition-colors flex items-center gap-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete Item
                  </button>
                </div>
              </div>

              {/* Adjust Stock Panel */}
              <div className="md:col-span-6 bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-black text-slate-950 uppercase">Update stock levels</h4>
                  <p className="text-[10px] text-slate-505">Log simple direct manual intake or dispatch out</p>
                </div>

                <form onSubmit={handleStockAdjustment} className="space-y-4 mt-3">
                  <div className="grid grid-cols-2 p-1 bg-slate-200/65 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setAdjustmentType('IN')}
                      className={`py-1.5 text-xs font-bold rounded-md transition-all ${
                        adjustmentType === 'IN' ? 'bg-white text-emerald-600 shadow-sm font-black' : 'text-slate-505'
                      }`}
                    >
                      STOCK IN (+)
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustmentType('OUT')}
                      className={`py-1.5 text-xs font-bold rounded-md transition-all ${
                        adjustmentType === 'OUT' ? 'bg-white text-red-650 shadow-sm font-black' : 'text-slate-505'
                      }`}
                    >
                      STOCK OUT (-)
                    </button>
                  </div>

                  {selectedProduct.hasColors && selectedProduct.colors && (
                    <div>
                      <label className="block text-[10px] font-bold text-slate-550 uppercase mb-1">Color variant</label>
                      <select
                        required
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                        value={selectedColorForAction}
                        onChange={(e) => setSelectedColorForAction(e.target.value)}
                      >
                        {Object.keys(selectedProduct.colors).map((color) => (
                          <option key={color} value={color}>{color}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-bold text-slate-550 uppercase mb-1">Quantity amount *</label>
                    <input
                      type="number"
                      step="any"
                      required
                      placeholder="e.g. 50"
                      className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                      value={adjustQty}
                      onChange={(e) => setAdjustQty(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-slate-955 hover:bg-slate-900 text-white font-extrabold text-xs uppercase rounded-lg"
                  >
                    Commit Stock Change
                  </button>
                </form>
              </div>

            </div>

            {/* Quick-Closing Footer Bar inside details view modal */}
            <div className="bg-slate-50 border-t border-slate-100 px-6 py-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-950 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all"
              >
                Close & Return
              </button>
            </div>

          </div>
        </div>
      )}

      {/* OVERLAY: EDITING PANEL FORM */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto flex items-center justify-center">
          <form onSubmit={handleUpdateProductSubmit} className="bg-white max-w-2xl w-full p-6 rounded-3xl border border-slate-200 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-extrabold text-slate-955 text-base uppercase">Modify Product Configuration</h3>
                <p className="text-[10px] text-slate-505">Tune storage parameters, update images, or color lists</p>
              </div>
              <button type="button" onClick={() => setEditingProduct(null)} className="text-slate-400 hover:text-slate-950">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-505 uppercase mb-1">Good Product Description / Name</label>
                <input 
                  type="text" 
                  required
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-505 uppercase mb-1">Storage Site</label>
                <select 
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  value={newSite}
                  onChange={(e) => setNewSite(e.target.value)}
                >
                  {ALL_POSSIBLE_SITES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-505 uppercase mb-1">Category</label>
                <input 
                  type="text"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-550 uppercase mb-1">Unit of measure *</label>
                <select 
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value)}
                >
                  <option value="pcs">Pieces (pcs)</option>
                  <option value="meters">Meters (meters)</option>
                  <option value="cartons">Cartons (karton)</option>
                  <option value="bundles">Bundles (xidhmo)</option>
                  <option value="rolls">Rolls (duub)</option>
                </select>
              </div>
            </div>

            {/* Images configuration */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-3">
              <span className="block text-xs font-bold text-slate-950">Multiple Images List ({newImagesList.length})</span>
              <div className="grid grid-cols-4 gap-2">
                {newImagesList.map((url, index) => (
                  <div key={index} className="relative aspect-video rounded-lg overflow-hidden border border-slate-200 bg-white">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button 
                      type="button" 
                      onClick={() => removeImageFromList(index)}
                      className="absolute top-1 right-1 p-1 bg-white/90 rounded-full text-red-650"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={triggerSimulatedPhoto}
                  className="aspect-video rounded-lg border-2 border-dashed border-slate-300 hover:border-red-500 flex flex-col items-center justify-center text-slate-400 hover:text-red-600 transition-colors"
                >
                  <Camera className="h-5 w-5" />
                  <span className="text-[9px] font-bold">Snap Camera</span>
                </button>
              </div>
            </div>

            {/* Colors setup with limits of 12 (Option 4-12 hidden until add clicked) */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-905">Configure Color Breakdown</span>
                <input 
                  type="checkbox"
                  className="h-5 w-5 rounded text-red-650 focus:ring-0"
                  checked={hasColorsSetup}
                  onChange={(e) => setHasColorsSetup(e.target.checked)}
                />
              </div>

              {hasColorsSetup ? (
                <div className="space-y-2 max-h-40 overflow-y-auto pt-2 border-t border-slate-205">
                  {colorInputs.slice(0, visibleColorsCount).map((col, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input 
                        type="text"
                        placeholder="Color style"
                        className="flex-1 p-2 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                        value={col.name}
                        onChange={(e) => {
                          const updated = [...colorInputs];
                          updated[idx].name = e.target.value;
                          setColorInputs(updated);
                        }}
                      />
                      <input 
                        type="number"
                        step="any"
                        placeholder="Qty"
                        className="w-24 p-2 bg-white border border-slate-200 rounded-lg text-xs font-bold"
                        value={col.qty}
                        onChange={(e) => {
                          const updated = [...colorInputs];
                          updated[idx].qty = e.target.value;
                          setColorInputs(updated);
                        }}
                      />
                    </div>
                  ))}
                  
                  {visibleColorsCount < 12 ? (
                    <button
                      type="button"
                      onClick={() => setVisibleColorsCount(prev => prev + 1)}
                      className="text-[11px] font-black text-red-650 underline hover:text-red-700"
                    >
                      + Add color style line ({visibleColorsCount + 1}/12)
                    </button>
                  ) : (
                    <span className="block text-[10px] text-emerald-600 font-black uppercase tracking-wider">
                      ✓ Max 12 colors configured and visual layout ready
                    </span>
                  )}
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Total quantity balance</label>
                  <input 
                    type="number"
                    step="any"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                    value={newQty}
                    onChange={(e) => setNewQty(e.target.value)}
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-505 uppercase mb-1">Handling Remarks</label>
              <textarea 
                rows="2"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold font-sans"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-red-655 hover:bg-red-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md"
            >
              Update Configuration Parameters & Sync Catalogue
            </button>
          </form>
        </div>
      )}

      {/* Profile/Password Secure update */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm p-4 flex items-center justify-center">
          <form onSubmit={handlePasswordChange} className="bg-white max-w-sm w-full p-6 rounded-2xl border border-slate-200 shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-955 text-sm uppercase">Modify Profile Secure Passcode</h3>
              <button type="button" onClick={() => setShowProfileModal(false)} className="text-slate-400 hover:text-slate-955">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg text-[11px] text-slate-505 space-y-1 font-mono">
              <p><strong>Operator:</strong> {currentUser.email}</p>
              <p><strong>Terminal Privilege:</strong> {currentUser.role}</p>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-505 uppercase mb-1">New Terminal Passcode</label>
              <input
                type="text"
                required
                placeholder="Type new passcode"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-905"
                value={newPasswordValue}
                onChange={(e) => setNewPasswordValue(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-red-655 hover:bg-red-700 text-white font-bold text-xs uppercase rounded-xl transition-all"
            >
              Update Password
            </button>
          </form>
        </div>
      )}

      {/* Confirmation overlays modal */}
      {customConfirmModal && (
        <div className="fixed inset-0 z-100 bg-slate-955/85 backdrop-blur-sm p-4 flex items-center justify-center">
          <div className="bg-white max-w-sm w-full p-6 rounded-3xl border border-slate-205 shadow-2xl text-center space-y-4">
            <div className="p-3 bg-red-50 text-red-600 rounded-full inline-block">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h4 className="font-black text-slate-955 text-sm uppercase">Action Verification Required</h4>
            <p className="text-xs text-slate-605 leading-relaxed">{customConfirmModal.message}</p>
            
            <div className="flex gap-2">
              <button
                type="button"
                onClick={closeConfirmModal}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-705 text-xs font-black uppercase"
              >
                Abort Action
              </button>
              <button
                type="button"
                onClick={() => {
                  customConfirmModal.onConfirm();
                  closeConfirmModal();
                }}
                className="flex-1 py-2 bg-red-655 hover:bg-red-700 rounded-xl text-white text-xs font-black uppercase"
              >
                Execute
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer Area */}
      <footer className="bg-slate-100 py-8 px-4 border-t border-slate-200 mt-12 text-center text-xs text-slate-550 font-mono">
        SICIID AW MUUSE COMPANY • Multi-Site Intelligent Inventory System (2026)
      </footer>

    </div>
  );
}