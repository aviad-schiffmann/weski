import React, { useState } from "react";
import "./search-form.scss";
import ResortsSelect from "./resorts-select/resorts-select";
import GuestsSelect from "./guests-select/guests-select";
import SearchButton from "./search-button/search-button";
import DatePicker from 'react-datepicker';
import dayjs from 'dayjs';
import { HotelSearchRequest } from "../../../types/hotels";

interface SearchFormProps {
    onSearch: (params: HotelSearchRequest) => void;
}

const SearchForm: React.FC<SearchFormProps> = ({ onSearch }) => {
    const [skiSiteId, setSkiSiteId] = useState<number>(1);
    const [groupSize, setGroupSize] = useState<number>(1);
    const [startDate, setStartDate] = useState<Date | null>(dayjs().toDate());
    const [endDate, setEndDate] = useState<Date | null>(dayjs().add(7, 'days').toDate());

    const handleSearch = () => {
        if (!startDate || !endDate) return;
        onSearch({
            ski_site: skiSiteId,
            group_size: groupSize,
            start_date: dayjs(startDate).format('MM/DD/YYYY'),
            end_date: dayjs(endDate).format('MM/DD/YYYY'),
        });
    };

    return (
        <div className="search-form">
            <ResortsSelect value={skiSiteId} onChange={setSkiSiteId} />
            <GuestsSelect value={groupSize} onChange={setGroupSize} />
            <DatePicker className="search-form-date-picker" selected={startDate} onChange={setStartDate} enableTabLoop={false} />
            <DatePicker className="search-form-date-picker" selected={endDate} onChange={setEndDate} enableTabLoop={false} />
            <SearchButton onClick={handleSearch} />
        </div>
    );
}

export default SearchForm;
