import Select from "react-select";

const StyledSelect = (props) => {
    const customClassNames = {
        control: () => "!rounded-lg !border-none !bg-white !shadow-none !min-h-[44px]",
        valueContainer: () => "!px-3 !py-2",
        placeholder: () => "!whitespace-nowrap !text-sm",
        singleValue: () => "!whitespace-nowrap !text-sm",
        indicatorsContainer: () => "!px-2",
        indicatorSeparator: () => "!hidden",
        menu: () => "!rounded-lg !mt-2 !border-0 !shadow-lg !overflow-hidden",
        menuList: () => "!rounded-lg !py-0 !max-h-60 custom-menu-list",
        option: (state) => {
            let classes = "!cursor-pointer !transition-all !duration-100 !text-[#1C1C1C] !text-[14px] !relative";
            
            if (state.isSelected || state.isFocused) {
                classes += " !bg-[#F3F4F6] !border-l-[5px] !border-l-black !pl-[15px] !py-3 !pr-5";
            } else {
                classes += " !bg-white !py-3 !px-5";
            }
            
            return classes;
        },
        ...props.classNames,
    };

    const customStyles = {
        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
        menu: (base) => ({
            ...base,
            marginTop: '8px',
            boxShadow: '0px 8px 16px rgba(0, 0, 0, 0.1)',
            border: 'none',
            borderRadius: '8px',
        }),
        menuList: (base) => ({
            ...base,
            padding: '0',
            maxHeight: '240px',
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch',
            '&::-webkit-scrollbar': {
                width: '8px',
            },
            '&::-webkit-scrollbar-track': {
                background: 'transparent',
            },
            '&::-webkit-scrollbar-thumb': {
                background: '#9CA3AF',
                borderRadius: '100px',
            },
            '&::-webkit-scrollbar-button': {
                height: '0',
                width: '0',
                display: 'block',
            },
        }),
        placeholder: (base) => ({
            ...base,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
        }),
        singleValue: (base) => ({
            ...base,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
        }),
        option: (base, state) => ({
            ...base,
            fontSize: '14px',
            lineHeight: '20px',
            fontFamily: 'Inter, sans-serif',
            fontWeight: '400',
            backgroundColor: (state.isSelected || state.isFocused) ? '#F3F4F6' : '#FFFFFF',
            color: '#1C1C1C',
            borderLeft: (state.isSelected || state.isFocused) ? '5px solid #1C1C1C' : 'none',
            paddingLeft: (state.isSelected || state.isFocused) ? '15px' : '20px',
            paddingRight: '20px',
            paddingTop: '12px',
            paddingBottom: '12px',
        }),
        control: (base) => ({
            ...base,
            minHeight: '44px',
            border: 'none',
            boxShadow: 'none',
            '&:hover': {
                border: 'none',
            },
        }),
        ...props.styles,
    };

    return (
        <Select
            {...props}
            classNames={customClassNames}
            styles={customStyles}
            menuPortalTarget={document.body}
        />
    );
};

export default StyledSelect;