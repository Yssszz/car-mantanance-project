import "../css/Navbar.css";
import Avatar from "@mui/material/Avatar";

function Navbar() {
    return (
        <nav>
            <div className="navbar">
                <div className="left">
                    <img className="logo" src="https://r2.fivemanage.com/INqJLuvqvnMaDIlxPrNvZ/fer.png" alt="logo" />
                </div>
                <div className="center">
                    <h1 className="logo-text">
                        GA<span className="logo-text2">RAGE</span>
                    </h1>
                </div>
                <div className="right">
                    <Avatar alt="Hamilton" src="https://r2.fivemanage.com/INqJLuvqvnMaDIlxPrNvZ/h_full_809.png" sx={{ bgcolor: "#f70d19bf", width: 56, height: 56 }} />
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
