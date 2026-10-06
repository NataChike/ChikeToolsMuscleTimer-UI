
import Footer from "./components/layout/Footer/Footer";
import Header from "./components/layout/Header/Header";
import SidebarLeft from "./components/layout/SidebarLeft/SidebarLeft";
import SidebarRight from "./components/layout/SidebarRight/SidebarRight";
import Router from "./Router";
import "./App.css";


export default function App() {
  return (
    <>
        <div className="d-flex flex-column min-vh-100">
          <Header />
          <main className="container-fluid flex-grow-1 row">
            <SidebarLeft />
            <div className="col-lg-8 col-12">
              <Router />
            </div>
            <SidebarRight />
          </main>
          <Footer />
        </div>
    </>
  );
}