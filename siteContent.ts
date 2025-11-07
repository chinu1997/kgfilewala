

export const INITIAL_SITE_CONTENT = {
  header: {
    title: "KGFILEWALA",
    logoUrl: "", // Empty by default, admin can upload
    walletLabel: "Wallet/Account",
    dropdown: {
        profile: "Profile",
        downloads: "My Downloads",
        cart: "My Cart",
        manageUsers: "Manage Users",
        logout: "Logout",
    },
    adminNotifications: {
        title: "Admin Notifications",
        noNotifications: "No new notifications.",
        clearAll: "Clear All",
    },
    userNotifications: {
        title: "My Notifications",
        noNotifications: "You have no new notifications.",
        clearAll: "Clear All",
    }
  },
  nav: [
    { id: 'nav-1', text: "Home", path: "/" },
    { id: 'nav-2', text: "Tools", path: "/tools" },
    { id: 'nav-3', text: "Add Funds", path: "/pricing" },
    { id: 'nav-4', text: "Recent", path: "/recent" },
    { id: 'nav-our-users', text: "Our Users", path: "/our-users" },
    { id: 'nav-5', text: "Login", path: "/login", requiresNoUser: true },
  ],
  footer: {
    about: {
      title: "About Us",
      logoUrl: "",
      logoLink: "/",
      text: "Your one stop solution... Mauris a sem interdum, poaillia a veites, me noalite lly Noa ld thur muge to is hee riuecious andich ito eri tiolicite to Ivhe feates."
    },
    quickLinks: {
      title: "Quick Links",
      links: [
        { id: 'fl-1', text: "Home", path: "/" },
        { id: 'fl-2', text: "Software Downloads", path: "/tools" },
        { id: 'fl-3', text: "Mobile Activation", path: "/category/box-tools" }
      ]
    },
    legal: {
      title: "Legal",
      links: [
        { id: 'll-1', text: "Privacy Policy", path: "#" },
        { id: 'll-2', text: "Terms & Conditions", path: "#" },
        { id: 'll-3', text: "Disclaimer", path: "#" }
      ]
    },
    stayConnected: {
      title: "Stay Connected",
      text: "Get the latest updates and offers.",
      newsletterPlaceholder: "Your Email",
      newsletterButtonText: "Subscribe",
    },
    socialLinks: [
      { id: 'social-fb', url: 'https://facebook.com', iconUrl: 'https://img.icons8.com/ios-filled/50/ffffff/facebook-f.png' },
      { id: 'social-tw', url: 'https://twitter.com', iconUrl: 'https://img.icons8.com/ios-filled/50/ffffff/twitterx.png' },
      { id: 'social-li', url: 'https://linkedin.com', iconUrl: 'https://img.icons8.com/ios-filled/50/ffffff/linkedin.png' }
    ],
    copyright: "© 2025 KGFILEWALA. All Rights Reserved."
  },
  home: {
    hero: {
      title: "KGFILEWALA",
      subtitle: "Unlock Your Devices",
      backgroundImages: ["https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=2070"],
    },
    sections: {
      fileManager: "File Manager View",
      recentFiles: "Recent Files",
      favoriteFiles: "Favorite Files",
    },
  },
  ourUsersPage: {
    header: {
        title: "Connecting You with Expertise, Worldwide",
        subtitle: "Your local partners, powered by a global network.",
    },
    agentSpotlight: {
        title: "Agent Spotlight",
        searchPlaceholder: "Search & Filter Agents...",
        agents: [
            { id: 'agent-1', name: 'Sanah Chan', title: 'Senior Consultant Manager', avatarUrl: 'https://i.pravatar.cc/150?u=woman1' },
            { id: 'agent-2', name: 'Paj Patel', title: 'Regional Joint Director', avatarUrl: 'https://i.pravatar.cc/150?u=man1' },
            { id: 'agent-3', name: 'Sofia Podingaz', title: 'Tech Trust', avatarUrl: 'https://i.pravatar.cc/150?u=woman2' },
            { id: 'agent-4', name: 'Sentia Pectingaz', title: 'Veriz Sertia', avatarUrl: 'https://i.pravatar.cc/150?u=man2' },
            { id: 'agent-5', name: 'John Doe', title: 'Lead Analyst', avatarUrl: 'https://i.pravatar.cc/150?u=man3' },
        ],
    },
    impactSection: {
        title: "Our Worldwide Impact",
        metrics: [
            { id: 'metric-1', icon: 'globe', value: '250 MILLION+', label: 'Worldwide Users' },
            { id: 'metric-2', icon: 'download', value: '180 MILLION+', label: 'Downloads' },
            { id: 'metric-3', icon: 'flag', value: '100+', label: 'Countries Served' },
            { id: 'metric-4', icon: 'users', value: '15,000+', label: 'Agent Desks' },
        ],
    },
    distributionSection: {
        title: "User Distribution by Continent",
        avatarUrl: "https://i.pravatar.cc/150?u=dist-avatar",
        chartData: [
            { id: 'dist-1', continent: 'Asia', percentage: 45, color: '#3b82f6' },
            { id: 'dist-2', continent: 'Europe', percentage: 25, color: '#8b5cf6' },
            { id: 'dist-3', continent: 'N. America', percentage: 15, color: '#14b8a6' },
            { id: 'dist-4', continent: 'S. America', percentage: 8, color: '#f97316' },
            { id: 'dist-5', continent: 'Africa', percentage: 5, color: '#ec4899' },
            { id: 'dist-6', continent: 'Oceania', percentage: 2, color: '#facc15' },
        ]
    },
    reviewsSection: {
        title: "Customer Reviews & Testimonials",
        overallRating: "4.9/5 Stars",
        reviews: [
            {
                id: 'review-1',
                companyLogoUrl: 'https://placehold.co/100x30/fafafa/999999?text=LOGO',
                companyName: 'Come_sep',
                text: 'Seamless experience, truly worldwide reach. Cunsductory expert ap yo as ke gilded enpaction',
                authorName: 'Randi Ma-hter',
                authorTitle: 'Cunsda Toun Norwo',
                avatarUrl: 'https://i.pravatar.cc/150?u=review-author1'
            },
        ],
    },
  },
  auth: {
    login: {
        title: "Login",
        subtitle: "Welcome back!",
        button: "Login",
        forgotPasswordLink: "Forgot Password?",
        togglePrompt: "Don't have an account?",
        toggleLink: "Register here",
    },
    register: {
        title: "Register",
        subtitle: "Create a new account to get started.",
        button: "Create Account",
        togglePrompt: "Already have an account?",
        toggleLink: "Login here",
    },
    otp: {
        title: "Verify Your Number",
        subtitle: "Enter the 6-digit code we sent to",
        button: "Verify & Create Account",
        otpLabel: "Verification Code",
        goBackLink: "Go Back",
        resendPrompt: "Didn't receive a code?",
        resendLink: "Resend",
    },
    form: {
        emailLabel: "Email",
        mobileNumberLabel: "Mobile Number",
        passwordLabel: "Password",
        confirmPasswordLabel: "Confirm Password",
    }
  },
  breadcrumbs: {
    root: "Folders",
  },
  category: {
    folderLabel: "folders",
    fileLabel: "files",
    foldersTitle: "Folders",
    filesTitle: "Files",
  },
  pricing: {
    mainTitle: "Add Funds to Your Wallet",
    subtitle: "Securely add funds via UPI and get instant access to our entire library of digital files and tools.",
    upiId: "your-upi-id@examplebank",
    paymentTitle: "Add ₹{amount} to Wallet",
    paymentInstructions: "Scan the QR to pay. After payment, click the WhatsApp button to send your payment screenshot to the admin for balance approval.",
    adminWhatsappNumber: "8658465589",
    adminWhatsappButtonText: "Contact Admin to Confirm Payment",
  },
  profilePage: {
    title: "My Profile",
    balanceLabel: "Wallet Balance",
    updateInfoTitle: "Update Information",
    fullNameLabel: "Full Name",
    bioLabel: "Bio",
    saveChangesButton: "Save Changes",
    transactionsTitle: "Transaction History",
  },
  whatsapp: {
    phoneNumber: "910000000000",
    iconUrl: "https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg",
    tooltip: "Chat on WhatsApp",
    editText: "Edit WhatsApp Button",
    editNumber: "Edit Number",
    uploadIcon: "Upload Icon",
  },
  activationForm: {
    title: "Activation Service",
    deliveryTimeLabel: "Delivery Time",
    quantityLabel: "Quantity (Range should be {min} - {max})",
    emailLabel: "Enter Email",
    passwordLabel: "Enter Password",
    usernameLabel: "Enter USERNAME",
    termsLabel: "I agree to terms and conditions",
    placeOrderButton: "Place an Order",
    orderSuccessMessage: "Order placed successfully! Check the Notifications page for status updates.",
  },
  imeiOrderPage: {
    enabled: true,
    title: "Zhizhen Schematics Activation",
    price: "1451.957",
    priceNote: "Rs.",
    deliveryTime: "Instant Delivery Time",
    avgDeliveryTime: "1 Minutes Average Delivery Time",
    orderButtonText: "Place an order",
    quantityLabel: "Quantity",
    formFieldsJSON: JSON.stringify([
      { "name": "masterPin", "label": "Master Pin", "type": "text", "placeholder": "", "required": true }
    ], null, 2),
    orderSuccessMessage: "Your order has been placed successfully. You will be notified once it is processed by an admin.",
  },
  notificationsPage: {
    adminTitle: "Manage All Notifications",
    userTitle: "My Notifications",
    noNotifications: "You have no notifications.",
    noAdminNotifications: "There are no notifications to display.",
    markAllAsRead: "Mark all as read",
    deleteAll: "Delete all",
    userColumn: "User",
    categoryAndCostColumn: "Category & Cost",
    submittedCredentialsColumn: "Submitted Credentials",
    statusColumn: "Status",
    dateColumn: "Date",
    actionsColumn: "Actions",
    approveButton: "Approve",
    rejectButton: "Reject",
    deleteButton: "Delete",
    replyButton: "Reply",
  },
};
