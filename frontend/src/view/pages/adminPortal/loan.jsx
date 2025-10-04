import { useEffect, useState } from 'react';
import { 
  CreditCard, 
  ArrowUpRight,
  Money
} from '@phosphor-icons/react';
import loanStoreManagements from '../../../store/tdPayroll/loan';
import LoanList from '../../component/loan/loanList';
import HeaderReusable from '../../component/setting/headerReusable';
import LoanForm from '../../component/loan/loanForm';

function LoanPages() {
  const { getLoan, loanCard } = loanStoreManagements();
  const [activeSection, setActiveSection] = useState('loans');
  const [selectedLoanData, setSelectedLoanData] = useState(null);
  const [showFormLoans, setShowFormLoans] = useState(false);
  const [showDetail, setShowDetail] = useState(false);

  useEffect(() => {
    if(!loanCard){
      const access_token = localStorage.getItem("accessToken");
      getLoan(access_token, "card-loan");
    }
  }, []);

  const sidebarItems = [
    {
      id: 'loans',
      title: 'Loans',
      icon: <CreditCard size={20} />
    },
    {
      id: 'advance-salary',
      title: 'Advance Salary',
      icon: <Money size={20} />
    }
  ];

  // Get filtered summary cards - UPDATED LOGIC
  const getFilteredSummaryCards = () => {
    if (!loanCard?.summaryCards) return [];
    
    if (activeSection === 'loans') {
      // Show "All Loans" aggregate + individual cards with regular loans
      return loanCard.summaryCards.filter(card => 
        card.id === 'all-loans' || // Show "All Loans" aggregate
        (card.hasRegular && !card.isAggregate) // Show individual cards with regular loans
      );
    } else if (activeSection === 'advance-salary') {
      // Show "All Advance Salary" aggregate + individual cards with advance salary
      return loanCard.summaryCards.filter(card => 
        card.id === 'all-advance' || // Show "All Advance Salary" aggregate  
        (card.hasAdvance && !card.isAggregate) // Show individual cards with advance salary
      );
    }
    
    // Default: show all cards
    return loanCard.summaryCards;
  };

  // Handle card click - navigate to LoanList
  const handleCardClick = (card) => {
    // Determine context dari activeSection dan card type
    let isAdvance;
    let loanNameUuid;
    
    if (card.isAggregate) {
      // Untuk aggregate cards
      if (card.id === 'all-loans') {
        isAdvance = false; // All regular loans
        loanNameUuid = null;
      } else if (card.id === 'all-advance') {
        isAdvance = true; // All advance salary
        loanNameUuid = null;
      }
    } else {
      // Untuk individual cards, isAdvance berdasarkan activeSection
      isAdvance = activeSection === 'advance-salary';
      loanNameUuid = getLoanNameUuid(card.id);
    }
    
    setSelectedLoanData({
      isAdvance,
      loanNameUuid,
      loanName: card.name,
      cardData: card
    });
  };


  // Get loanNameUuid from grouped data
  const getLoanNameUuid = (loanType) => {
    if (!loanCard?.groupedData || !loanCard.groupedData[loanType]) return null;
    
    const sampleLoan = loanCard.groupedData[loanType].loans[0];
    return sampleLoan?.loanNameUuid || null;
  };

  // Handle back to summary
  const handleBackToSummary = () => {
    setSelectedLoanData(null);
    setShowFormLoans(false); // Reset form state when going back
  };

  // Handle add loan form dengan parameter
  const addLoans = (isAdvanceSalary = false) => {
    if (isAdvanceSalary) {
      setSelectedLoanData({
        isAdvance: true,
        loanNameUuid: null,
        loanName: "Advance Salary",
        cardData: null
      });
    }
    
    setShowFormLoans(!showFormLoans);
  }

  const handleShowForm = () => {
    setShowFormLoans(!showFormLoans);
  }

  // Get dynamic header props
  const getHeaderProps = () => {
    if (showFormLoans) {
      return {
        title: selectedLoanData ? 
          `Create ${selectedLoanData.loanName}` : 
          (activeSection === "loans" ? "Create Loan" : "Create Advance Salary"),
        isAddData: false,
        handleBack: handleShowForm
      };
    }
    
    if (selectedLoanData) {
      return {
        title: selectedLoanData.loanName,
        isAddData: true,
        addDataTitle: `Create ${activeSection === 'advance-salary' ? 'Advance Salary' : 'Loan'}`,
        handleShowModal: () => addLoans(selectedLoanData.isAdvance),
        handleBack: handleBackToSummary
      };
    }
    
    return {
      title: `${activeSection === 'loans' ? 'All Loans' : 'All Advance Salary'}`,
      isAddData: true,
      addDataTitle: activeSection === "loans" ? "Create Loan" : "Create Advance Salary",
      handleShowModal: () => addLoans(activeSection === "advance-salary")
    };
  };

  // Render summary cards (grouping view)
  const renderSummaryCards = (cards) => {
    if (!cards.length) {
      return (
        <div className="text-center text-gray-500 py-8">
          No {activeSection === 'advance-salary' ? 'advance salary' : 
              activeSection === 'loans' ? 'loan' : ''} data found
        </div>
      );
    }

    return cards.map((card) => (
      <div
        key={card.id}
        className={`bg-white h-[400px] w-full rounded-2xl p-4 border cursor-pointer`}
        onClick={() => handleCardClick(card)}
      >
        <div className={`w-full h-full rounded-xl flex flex-col justify-between p-5 relative bg-gray-td-50`}>
          <div className="w-3 h-3 border-2 rounded-full absolute top-2 left-2 bg-white"></div>
          <div className="w-3 h-3 border-2 rounded-full absolute top-2 right-2 bg-white"></div>
          <div className="w-3 h-3 border-2 rounded-full absolute bottom-2 left-2 bg-white"></div>
          <div className="w-3 h-3 border-2 rounded-full absolute bottom-2 right-2 bg-white"></div>
          
          <div className="flex justify-end items-start mb-4">
            <ArrowUpRight size={70} className="" />
          </div>

          <div className="">
            <h3 className="text-4xl font-semibold text-gray-800 mb-4">
              {card.name}
            </h3>

            {/* Employee avatars */}
            <div className="flex items-center space-x-2">
              <div className="flex -space-x-2">
                <div className="w-10 h-10 bg-blue-500 rounded-full border-2 border-white flex items-center justify-center">
                  <span className="text-xs text-white font-medium">👤</span>
                </div>
                <div className="w-10 h-10 bg-orange-500 rounded-full border-2 border-white flex items-center justify-center">
                  <span className="text-xs text-white font-medium">👤</span>
                </div>
                <div className="w-10 h-10 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                  <span className="text-xs text-white font-medium">👤</span>
                </div>
              </div>
              <span className="text-xl font-medium">
                +{card.employeeCount}
              </span>
            </div>
        </div>
        </div>
      </div>
    ));
  };

  const headerProps = getHeaderProps();

  return (
    <div className="w-full h-full flex flex-col items-start justify-start overflow-hidden pt-12">
      {/* Header always visible */}
      {!showDetail && (
        <HeaderReusable {...headerProps} />
      )}
      
      {/* Content area */}
      {showFormLoans ? (
        // Form view
        <div className="w-full flex-1 bg-gray-td-100">
          <div className="w-full p-5">
            <LoanForm 
              setShowForm={handleShowForm} 
              isAdvance={selectedLoanData?.isAdvance || (activeSection === "advance-salary")}
              loanType={activeSection}
              setSelectedLoanData={setSelectedLoanData}
            />
          </div>
        </div>
      ) : selectedLoanData ? (
        // List view - LoanList handles its own layout now
        <LoanList 
          isAdvance={selectedLoanData.isAdvance}
          loanNameUuid={selectedLoanData.loanNameUuid}
          loanName={selectedLoanData.loanName}
          setSelectedLoanData={setSelectedLoanData}
          onBack={handleBackToSummary}
          showDetail={showDetail} 
          setShowDetail={setShowDetail}
        />
      ) : (
        // Summary cards view
        <div className="flex w-full flex-1 items-start justify-start bg-gray-td-100">
          {/* Sidebar */}
          <div className="w-64 flex flex-col p-5 h-full">
            <div className="">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">Benefits</h2>
              <nav className="space-y-2">
                {sidebarItems.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg duration-300 ease-in-out transition-all cursor-pointer ${
                      activeSection === item.id
                        ? 'bg-blue-td-50 text-blue-td-600 border' 
                        : 'text-gray-td-600 hover:bg-gray-td-50'
                    }`}
                    onClick={() => {
                      setActiveSection(item.id);
                      setSelectedLoanData(null); // Reset selection
                      setShowFormLoans(false); // Reset form state
                    }}
                  >
                    {item.icon}
                    <span className="font-medium">{item.title}</span>
                  </div>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 h-full p-8 bg-gray-td-50 overflow-auto">
            {!loanCard ? (
              <div className="text-center text-gray-500">Loading...</div>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-6">
                  {renderSummaryCards(getFilteredSummaryCards())}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default LoanPages;