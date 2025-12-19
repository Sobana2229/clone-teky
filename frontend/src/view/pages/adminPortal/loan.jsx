import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  CreditCard, 
  ArrowUpRight,
  Money
} from '@phosphor-icons/react';
import loanStoreManagements from '../../../store/tdPayroll/loan';
import LoanList from '../../component/loan/loanList';
import HeaderReusable from '../../component/setting/headerReusable';
import LoanForm from '../../component/loan/loanForm';
import authStoreManagements from '../../../store/tdPayroll/auth';
import { checkPermission } from '../../../../helper/globalHelper';
import PaginationPages from '../../component/paginations';
import { useNavigation } from '../../../context/NavigationContext';

function LoanPages() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setCustomBackHandler } = useNavigation();
  const { getLoan, loanCard, loanAdvanceSalary } = loanStoreManagements();
  const getSectionFromPathname = (pathname) => {
    if (pathname === '/advance-salary') return 'advance-salary';
    if (pathname === '/advance-salary/') return 'advance-salary';
    if (pathname === '/loans') return 'loans';
    if (pathname === '/loans/') return 'loans';
    if (pathname === '/loan') return 'loans';
    if (pathname === '/loan/') return 'loans';
    return null;
  };

  const getPathForSection = (section) => {
    if (section === 'advance-salary') return '/advance-salary';
    return '/loans';
  };

  const [activeSection, setActiveSection] = useState(() => {
    const byPath = getSectionFromPathname(location.pathname);
    if (byPath) return byPath;
    return loanCard ? 'loans' : 'advance-salary';
  });
  const [selectedLoanData, setSelectedLoanData] = useState(null);
  const [showFormLoans, setShowFormLoans] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const { user } = authStoreManagements();

  useEffect(() => {
    const byPath = getSectionFromPathname(location.pathname);
    if (byPath && byPath !== activeSection) {
      setActiveSection(byPath);
      setSelectedLoanData(null);
      setShowFormLoans(false);
    }
  }, [location.pathname]);

  useEffect(() => {
    if(!loanCard){
      const access_token = localStorage.getItem("accessToken");
      getLoan(access_token, "card-loan");
    }
  }, []);

  useEffect(() => {
    if(!loanAdvanceSalary){
      const access_token = localStorage.getItem("accessToken");
      getLoan(access_token, "card-advance-salary");
    }
  }, []);

  useEffect(() => {
    if (selectedLoanData || showDetail) {
      setCustomBackHandler(() => handleCustomBack);
    } else {
      setCustomBackHandler(null);
    }

    return () => {
      setCustomBackHandler(null);
    };
  }, [selectedLoanData, showDetail]);

  const getSidebarItems = () => {
    const items = [
      {
        id: 'loans',
        title: 'Loans',
        icon: <CreditCard size={20} />,
        permission: { module: 'Loan', action: 'View' }
      },
      {
        id: 'advance-salary',
        title: 'Advance Salary',
        icon: <Money size={20} />,
        permission: { module: 'Advance Salary', action: 'View' }
      }
    ];

    return items.filter(item => 
      checkPermission(user, item.permission.module, item.permission.action)
    );
  };

  const sidebarItems = getSidebarItems();

  const getCurrentData = () => {
    return activeSection === 'loans' ? loanCard : loanAdvanceSalary;
  };

  const getFilteredSummaryCards = () => {
    const currentData = getCurrentData();
    if (!currentData?.summaryCards) return [];
    return currentData.summaryCards;
  };

  const handleCardClick = (card) => {
    const currentData = getCurrentData();
    
    // Use card.isSalaryAdvance if available, otherwise use currentData.isSalaryAdvance
    const isSalaryAdvance = card.isSalaryAdvance !== undefined 
      ? card.isSalaryAdvance 
      : currentData.isSalaryAdvance;
    
    setSelectedLoanData({
      isSalaryAdvance: isSalaryAdvance,
      loanNameUuid: card.isAggregate ? null : getLoanNameUuid(card.id),
      loanName: card.name,
      cardData: card
    });
  };

  const getLoanNameUuid = (loanType) => {
    const currentData = getCurrentData();
    if (!currentData?.groupedData || !currentData.groupedData[loanType]) return null;
    
    const sampleLoan = currentData.groupedData[loanType].loans[0];
    return sampleLoan?.loanNameUuid || null;
  };

  const handleBackToSummary = () => {
    setSelectedLoanData(null);
    setShowFormLoans(false);
    setShowDetail(false);
  };

  const handleCustomBack = () => {
    if (showDetail) {
      setShowDetail(false);
    } else if (selectedLoanData) {
      handleBackToSummary();
    }
  };

  const addLoans = () => {
    setSelectedLoanData({
      isSalaryAdvance: activeSection === 'advance-salary',
      loanNameUuid: null,
      loanName: activeSection === 'advance-salary' ? "Advance Salary" : "Loan",
      cardData: null
    });
    
    setShowFormLoans(!showFormLoans);
  }

  const handleShowForm = () => {
    setShowFormLoans(!showFormLoans);
  }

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
        handleShowModal: addLoans,
        handleBack: handleBackToSummary
      };
    }
    
    return {
      title: `${activeSection === 'loans' ? 'All Loans' : 'All Advance Salary'}`,
      isAddData: true,
      addDataTitle: activeSection === "loans" ? "Create Loan" : "Create Advance Salary",
      handleShowModal: addLoans
    };
  };

  const formatCardName = (name, max = 20) => {
    if (!name) return '';
    const cleaned = name.replace(/ Loan$/, ''); // hapus suffix " Loan"
    return cleaned.length > max ? `${cleaned.slice(0, max)}...` : cleaned;
  };

  const getAvatarBgColor = (idx) => {
    const colors = [
      "bg-red-100",
      "bg-blue-100",
      "bg-green-100",
      "bg-purple-100",
      "bg-pink-100",
      "bg-teal-100",
    ];
    return colors[idx % colors.length];
  };

  const getEmployeeInitialsForCard = (card) => {
    const loans = currentData?.groupedData?.[card?.id]?.loans;
    if (!Array.isArray(loans) || loans.length === 0) return [];

    const byEmployee = new Map();
    for (const loan of loans) {
      const uuid = loan?.employeeUuid || loan?.Employee?.uuid;
      if (!uuid || byEmployee.has(uuid)) continue;

      const firstName = loan?.Employee?.firstName?.toString()?.trim() || "";
      const lastName = loan?.Employee?.lastName?.toString()?.trim() || "";
      const source = firstName || lastName;
      const initial = source ? source.charAt(0).toUpperCase() : "?";
      byEmployee.set(uuid, initial);
    }

    return Array.from(byEmployee.values());
  };

  const renderSummaryCards = (cards) => {
    if (!cards.length) {
      return (
        <div className="text-center text-gray-500 py-8">
          No {activeSection === 'advance-salary' ? 'advance salary' : 'loan'} data found
        </div>
      );
    }

    return cards.map((card) => (
      <div
        key={card.id}
        className={`bg-white h-[230px] w-full rounded-3xl p-4 cursor-pointer shadow-md`}
        onClick={() => handleCardClick(card)}
      >
        <div className={`w-full h-full rounded-2xl flex flex-col justify-between p-5 border relative shadow-sm bg-gray-td-50`}>          
          <div className="flex justify-end items-start absolute top-4 right-4">
            <ArrowUpRight size={60} className="" />
          </div>

          <div className="absolute bottom-5 left-5">
            <h3 className="text-3xl font-semibold text-gray-800 mb-4">
              {formatCardName(card.name, 15)}
            </h3>

            <div className="flex items-center space-x-2">
              {(() => {
                const initials = getEmployeeInitialsForCard(card);
                const totalCount = typeof card?.employeeCount === "number" ? card.employeeCount : initials.length;
                const shownCount = Math.min(3, Math.max(0, totalCount));
                const shown = initials.slice(0, shownCount);
                const remaining = Math.max(0, totalCount - shown.length);
                if (initials.length > 0) {
                  return (
                    <div className="flex items-center">
                      {shown.map((ch, idx) => (
                        <div
                          key={`${card.id}-initial-${idx}`}
                          className={`h-8 w-8 rounded-full ${getAvatarBgColor(idx)} text-gray-700 text-sm font-medium flex items-center justify-center ring-2 ring-white ${idx !== 0 ? '-ml-3' : ''}`}
                        >
                          {ch}
                        </div>
                      ))}
                      {remaining > 0 && (
                        <div className="h-8 w-8 rounded-full bg-white border border-gray-200 text-gray-700 text-sm font-medium flex items-center justify-center ring-2 ring-white -ml-3">
                          +{remaining}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <div className="flex -space-x-2">
                    <div className="w-7 h-7 bg-blue-500 rounded-full border-2 border-white flex items-center justify-center">
                      <span className="text-xs text-white font-medium">👤</span>
                    </div>
                    <div className="w-7 h-7 bg-orange-500 rounded-full border-2 border-white flex items-center justify-center">
                      <span className="text-xs text-white font-medium">👤</span>
                    </div>
                    <div className="w-7 h-7 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                      <span className="text-xs text-white font-medium">👤</span>
                    </div>
                  </div>
                );
              })()}
              <span className="text-xl font-medium hidden">
                +{card.employeeCount}
              </span>
            </div>
          </div>
        </div>
      </div>
    ));
  };

  const currentData = getCurrentData();
  const headerProps = getHeaderProps();

  const allCards = getFilteredSummaryCards();
  const totalRecords = allCards.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / rowsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * rowsPerPage;
  const endIndexExclusive = Math.min(startIndex + rowsPerPage, totalRecords);
  const paginatedCards = allCards.slice(startIndex, endIndexExclusive);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeSection]);

  useEffect(() => {
    if (currentPage !== safeCurrentPage) {
      setCurrentPage(safeCurrentPage);
    }
  }, [safeCurrentPage]);

  return (
    <div className="w-full h-full flex flex-col items-start justify-start overflow-hidden pt-14">
      {/* {!showDetail && (
        <HeaderReusable {...headerProps} />
      )}
       */}
      {showFormLoans ? (
        <div className="w-full flex-1 bg-white">
          <div className="w-full p-5">
            <LoanForm 
              setShowForm={handleShowForm} 
              isAdvance={selectedLoanData?.isSalaryAdvance}
              setSelectedLoanData={setSelectedLoanData}
            />
          </div>
        </div>
      ) : selectedLoanData ? (
        <LoanList 
          isAdvance={selectedLoanData.isSalaryAdvance}
          loanNameUuid={selectedLoanData.loanNameUuid}
          loanName={selectedLoanData.loanName}
          setSelectedLoanData={setSelectedLoanData}
          onBack={handleBackToSummary}
          showDetail={showDetail} 
          setShowDetail={setShowDetail}
          activeSection={activeSection}
          handleAddLoan={addLoans}
        />
      ) : (
        <div className="flex w-full flex-1 items-start justify-start bg-gray-td-100">
          {/* <div className="w-64 flex flex-col p-5 h-full">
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
                      setSelectedLoanData(null);
                      setShowFormLoans(false);

                      const nextPath = getPathForSection(item.id);
                      if (location.pathname !== nextPath) {
                        navigate(nextPath);
                      }
                    }}
                  >
                    {item.icon}
                    <span className="font-medium">{item.title}</span>
                  </div>
                ))}
              </nav>
            </div>
          </div> */}

          <div className="flex-1 h-full p-5 bg-white overflow-auto relative">
            {checkPermission(user, "Payslips", "View") ? (
              !currentData ? (
                <div className="text-center text-gray-500">Loading...</div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-10 h-[96%] overflow-y-auto pb-20">
                    {renderSummaryCards(paginatedCards)}
                  </div>
                </>
              )
            ) : (
              <p>No data available</p>
            )}
            {/* Pagination */}
            <div className="w-full absolute bottom-0 z-10 left-0 flex items-center justify-between px-10 py-4 bg-white">
              <div className="flex items-center gap-3 text-sm text-gray-500">
                <span>Showing</span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(parseInt(e.target.value, 10));
                    setCurrentPage(1);
                  }}
                  className="border rounded-md px-2 py-1 bg-white text-gray-800"
                >
                  {[10, 25, 50, 100].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
              <span>
                Showing {totalRecords === 0 ? 0 : startIndex + 1} to {endIndexExclusive} out of {totalRecords} records
              </span>
              <PaginationPages
                totalPages={totalPages}
                currentPage={safeCurrentPage}
                setCurrentPage={setCurrentPage}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LoanPages;
