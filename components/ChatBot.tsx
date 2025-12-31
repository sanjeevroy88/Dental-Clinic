import React, { useState, useRef, useEffect } from 'react';
import { getChatbotResponse } from '../services/geminiService';
import { Message } from '../types';

const ChatBot: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: "Hello! I'm Pranaya. I'm here to help you book your dental visit at BrightSmile. \n\nTo begin, could you please tell me your full name?", timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const generateGoogleCalendarLink = (data: any) => {
    const baseUrl = "https://calendar.google.com/calendar/render?action=TEMPLATE";
    const text = encodeURIComponent(`Dental Visit: ${data.name}`);
    const details = encodeURIComponent(`
PATIENT RECEIPT
------------------
Name: ${data.name}
Age: ${data.age}
Phone: ${data.phone}
Issue: ${data.problem}
Location: BrightSmile Dental Clinic
Notification sent to: sanjeev.roy88@gmail.com
    `.trim());
    return `${baseUrl}&text=${text}&details=${details}`;
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: 'user', content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));
      
      const result = await getChatbotResponse(history, input);
      
      const parts = result.candidates?.[0]?.content?.parts || [];
      const call = parts.find(p => p.functionCall);
      const textPart = parts.find(p => p.text);

      if (call && call.functionCall?.name === 'finalizeBooking') {
        const args = call.functionCall.args;
        setBookingConfirmed({
          ...args,
          bookingId: `BS-${Math.floor(100000 + Math.random() * 900000)}`,
          dateGenerated: new Date().toLocaleDateString()
        });
        
        const responseText = textPart?.text || `Booking confirmed for ${args.name}. Your digital receipt is ready below.`;
        setMessages(prev => [...prev, { role: 'model', content: responseText, timestamp: new Date() }]);
      } else if (textPart?.text) {
        setMessages(prev => [...prev, { role: 'model', content: textPart.text, timestamp: new Date() }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', content: "I apologize, I'm having trouble processing that. Let's try again.", timestamp: new Date() }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden max-w-4xl mx-auto">
      {/* Chat Header */}
      <div className="bg-blue-600 p-4 text-white flex items-center justify-between shadow-md z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center border border-white/30 backdrop-blur-md">
            <i className="fas fa-id-badge text-lg"></i>
          </div>
          <div>
            <h3 className="font-bold text-white tracking-tight">Pranaya</h3>
            <p className="text-[10px] text-blue-100 uppercase font-bold tracking-widest">Digital Concierge</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center space-x-2 bg-blue-700/50 px-3 py-1 rounded-full border border-blue-500/30">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
          <span className="text-[10px] font-bold">LIVE BOOKING ACTIVE</span>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-slate-50/50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-2xl shadow-sm ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-none' 
                : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
            }`}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">{msg.content}</p>
              <div className="flex items-center mt-2 opacity-50 space-x-1">
                <i className="far fa-clock text-[9px]"></i>
                <span className="text-[9px] uppercase font-bold">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </div>
        ))}

        {/* Booking Receipt Card */}
        {bookingConfirmed && (
          <div className="flex justify-center my-8 animate-in zoom-in-95 duration-500 ease-out">
            <div className="w-full max-w-sm bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xl ring-1 ring-slate-900/5 relative">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-600"></div>
              
              {/* Receipt Content */}
              <div className="p-8 text-slate-800">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-3 text-blue-600 border border-blue-100">
                    <i className="fas fa-check-double text-2xl"></i>
                  </div>
                  <h4 className="text-xl font-black uppercase tracking-tighter text-slate-900">Appointment Receipt</h4>
                  <p className="text-[10px] text-slate-400 font-bold mt-1 tracking-widest uppercase">BrightSmile Dental Clinic</p>
                </div>

                <div className="space-y-4 border-y border-dashed border-slate-200 py-6 my-6">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Reference</span>
                    <span className="text-xs font-black text-slate-900">{bookingConfirmed.bookingId}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Patient</span>
                    <span className="text-xs font-bold text-slate-800">{bookingConfirmed.name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Phone</span>
                    <span className="text-xs font-bold text-slate-800">{bookingConfirmed.phone}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Visit Time</span>
                    <span className="text-xs font-black text-blue-600">{bookingConfirmed.appointmentTime}</span>
                  </div>
                  <div className="pt-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Reason</span>
                    <p className="text-xs italic text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">"{bookingConfirmed.problem}"</p>
                  </div>
                </div>

                <div className="text-center space-y-4">
                  <p className="text-[10px] text-slate-500 font-medium">
                    <i className="fas fa-paper-plane mr-2 text-blue-500"></i>
                    Confirmation sent to <span className="text-slate-900 font-bold">sanjeev.roy88@gmail.com</span>
                  </p>
                  
                  <a 
                    href={generateGoogleCalendarLink(bookingConfirmed)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center space-x-2 w-full py-3.5 bg-slate-900 text-white rounded-xl font-bold text-xs hover:bg-black transition-all shadow-lg active:scale-95"
                  >
                    <i className="fab fa-google"></i>
                    <span>SYNC TO GOOGLE CALENDAR</span>
                  </a>
                  
                  <button 
                    onClick={() => window.print()}
                    className="text-[10px] font-bold text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest"
                  >
                    <i className="fas fa-print mr-1"></i> Print Receipt
                  </button>
                </div>
              </div>
              
              {/* Receipt Bottom Decor */}
              <div className="bg-slate-50 px-8 py-3 flex justify-center space-x-4">
                 <div className="h-1 w-8 bg-slate-200 rounded-full"></div>
                 <div className="h-1 w-8 bg-slate-200 rounded-full"></div>
                 <div className="h-1 w-8 bg-slate-200 rounded-full"></div>
              </div>
            </div>
          </div>
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-none flex items-center space-x-3 shadow-sm ring-1 ring-slate-100">
              <div className="flex space-x-1">
                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce"></div>
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pranaya is typing</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <div className="p-4 bg-white border-t border-slate-100 shadow-up">
        <form onSubmit={handleSend} className="flex items-center space-x-3 max-w-3xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Answer Pranaya here..."
            autoFocus
            autoComplete="off"
            className="flex-1 px-5 py-3.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 bg-slate-50 text-slate-900 placeholder-slate-400 text-sm transition-all font-medium"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-blue-600 text-white w-12 h-12 rounded-2xl flex items-center justify-center hover:bg-blue-700 transition-all disabled:opacity-50 shadow-xl shadow-blue-100 group shrink-0 active:scale-95"
          >
            <i className="fas fa-paper-plane group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"></i>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatBot;