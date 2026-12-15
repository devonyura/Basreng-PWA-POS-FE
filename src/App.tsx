import { Route } from "react-router-dom";
import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
} from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import { receiptOutline, list, storefront } from "ionicons/icons";

/* Core CSS required for Ionic components to work properly */
import "@ionic/react/css/core.css";

/* Basic CSS for apps built with Ionic */
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";

/* Optional CSS utils that can be commented out */
import "@ionic/react/css/padding.css";
import "@ionic/react/css/float-elements.css";
import "@ionic/react/css/text-alignment.css";
import "@ionic/react/css/text-transformation.css";
import "@ionic/react/css/flex-utils.css";
import "@ionic/react/css/display.css";

/**
 * Ionic Dark Mode
 * -----------------------------------------------------
 * For more info, please see:
 * https://ionicframework.com/docs/theming/dark-mode
 */

/* import '@ionic/react/css/palettes/dark.always.css'; */
/* import '@ionic/react/css/palettes/dark.class.css'; */
// import '@ionic/react/css/palettes/dark.system.css'

/* Theme variables */
import "./theme/variables.css";
import StudentAdd from "./pages/StudentAdd";
import StudentEdit from "./pages/StudentEdit";

import { AuthProvider } from "./context/AuthContext";
import LoginForm from "./pages/LoginForm";
import KasirPage from "./pages/kasir/KasirPage";
import TransactionHistory from "./pages/transaction_history/TransactionHistory";
import Dashboard from "./pages/dashboard/Dashboard";
import ProductListPage from "./pages/products/ProductListPage";
import CategoryListPage from "./pages/categories/CategoryListPage";
import BranchListPage from "./pages/branch/BranchListPage";
import UsersListPage from "./pages/users/UsersListPage";
import ReportPage from "./pages/reports/ReportPage";
import ResellerListPage from "./pages/resellers/ResellerListPage";
import PackageListPage from "./pages/products/PackageListPage";
import FloatingBranchBadge from "./components/FloatingBranchBadge";
import DailyProductSales from "./pages/reports/DailyProductSales";

setupIonicReact();

const App: React.FC = () => {
  return (
    <AuthProvider>
      <IonApp>
        <IonReactRouter>
          <IonTabs>
            <FloatingBranchBadge />
            <IonRouterOutlet>
              <Route exact path={`/login`}>
                <LoginForm />
              </Route>
              <Route exact path={`/student-add`}>
                <StudentAdd />
              </Route>
              <Route exact path={`/student-edit`}>
                <StudentEdit />
              </Route>
              <Route exact path={`/kasir`}>
                <KasirPage />
              </Route>
              <Route exact path={`/order`}>
                <KasirPage />
              </Route>
              <Route exact path={`/transactionhistory`}>
                <TransactionHistory />
              </Route>
              <Route exact path={`/dashboard`}>
                <Dashboard />
              </Route>
              <Route exact path={`/`}>
                <Dashboard />
              </Route>
              <Route exact path={`/product-list`}>
                <ProductListPage />
              </Route>
              <Route exact path={`/package-list`}>
                <PackageListPage />
              </Route>
              <Route exact path={`/categories`}>
                <CategoryListPage />
              </Route>
              <Route exact path={`/branch`}>
                <BranchListPage />
              </Route>
              <Route exact path={`/users`}>
                <UsersListPage />
              </Route>
              <Route exact path={`/report`}>
                <ReportPage />
              </Route>
              <Route exact path={`/resellers`}>
                <ResellerListPage />
              </Route>
              <Route exact path={`/report/daily-product-sales`}>
                <DailyProductSales />
              </Route>
            </IonRouterOutlet>
            <IonTabBar slot="bottom">
              <IonTabButton tab="dashboard" href={`/dashboard`}>
                <IonIcon aria-hidden="true" icon={storefront} />
                <IonLabel>Dashboard</IonLabel>
              </IonTabButton>
              <IonTabButton tab="kasir" href={`/kasir`}>
                <IonIcon aria-hidden="true" icon={receiptOutline} />
                <IonLabel>Kasir</IonLabel>
              </IonTabButton>
              <IonTabButton
                tab="transactionhistory"
                href={`/transactionhistory`}
              >
                <IonIcon aria-hidden="true" icon={list} />
                <IonLabel>Riwayat Transaksi</IonLabel>
              </IonTabButton>
            </IonTabBar>
          </IonTabs>
        </IonReactRouter>
      </IonApp>
    </AuthProvider>
  );
};

export default App;
