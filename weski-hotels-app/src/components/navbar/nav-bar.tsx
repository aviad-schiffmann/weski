import React from "react";
import "./nav-bar.scss";
import WeSkiLogo from "../weski-logo/weski-logo";
import SearchForm from "../search-form/search-form";
import { HotelSearchRequest } from "../../types/hotels";

interface NavBarProps {
    onSearch: (params: HotelSearchRequest) => void;
}

const NavBar: React.FC<NavBarProps> = ({ onSearch }) => {
    return (
        <div className="nav-bar">
            <WeSkiLogo />
            <SearchForm onSearch={onSearch} />
        </div>
    );
}

export default NavBar;
