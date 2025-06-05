import { useRef } from "react";

function BonusLetterTamplates() {
    const contentRef = useRef(null);

    return (
        <div
            ref={contentRef}
            className="w-full max-w-4xl mx-auto bg-white p-8 font-sans shadow-md text-sm text-gray-800"
        >
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h2 className="text-lg font-semibold">emaar2</h2>
                    <p className="text-xs text-gray-600 leading-snug">
                        Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has
                        been the industry's standard dummy text ever since the 1500s, when an unknown printer took a
                        galley of type and scrambled it to make address 2 chennai Tamil Nadu 600008 India
                    </p>
                </div>
                <div>
                    <img
                        src="https://placekitten.com/100/100"
                        alt="Profile"
                        className="w-16 h-16 object-cover rounded"
                    />
                </div>
            </div>

            <hr className="my-4" />

            <h1 className="text-2xl font-bold mb-6">BONUS LETTER</h1>

            <div className="flex justify-between mb-4">
                <p>
                    Dear <strong>Preet Setty</strong>, (Employee ID: emp012)
                </p>
                <p>
                    <span className="font-medium">Date:</span>{" "}
                    <span className="font-bold">05/06/2025</span>
                </p>
            </div>

            <p className="mb-6">
                We are pleased to inform you the Bonus quantum for the year (2021) is as follows:
            </p>

            <hr className="my-4" />

            <h2 className="uppercase text-gray-600 font-semibold mb-4 text-sm tracking-widest">
                Bonus Details
            </h2>

            <div className="mb-6">
                <div className="flex justify-between py-1">
                    <span>Bonus Amount</span>
                    <span className="text-green-600 font-bold">: ₹1,00,000.00</span>
                </div>
                <div className="flex justify-between py-1">
                    <span>Bonus Percentage</span>
                    <span className="text-green-600 font-bold">: 200%</span>
                </div>
            </div>

            <p className="mb-4">
                The above mentioned amount has been transferred to your company salary account on{" "}
                <strong>12 April 2021</strong>.
            </p>

            <p className="mb-1">
                We appreciate your efforts so far and assure you a rewarding career.
            </p>
            <p>Congratulations and best wishes!</p>
        </div>
    );
}

export default BonusLetterTamplates;
