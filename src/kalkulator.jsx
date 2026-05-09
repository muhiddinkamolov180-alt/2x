import React, { useState, useEffect, useCallback } from "react";
import "./index.css";

const Dashboard = () => {
  // --- STATE MANAGEMENT ---
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [notes, setNotes] = useState(() => JSON.parse(localStorage.getItem("notes")) || []);
  const [newNote, setNewNote] = useState("");
  const [time, setTime] = useState(new Date());
  const [isRadians, setIsRadians] = useState(true);

  // --- JONLI VAQT ---
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // --- KALKULATOR FUNKSIYALARI ---
  const calculateResult = useCallback(() => {
    try {
      let sanitized = input
        .replace(/π/g, Math.PI)
        .replace(/e/g, Math.E)
        .replace(/\^/g, "**")
        .replace(/√/g, "Math.sqrt")
        .replace(/sin/g, isRadians ? "Math.sin" : "(val) => Math.sin(val * Math.PI / 180)")
        // ... boshqa funksiyalar
      
      const result = eval(sanitized); // Oddiyroq variant, xavfsizlik uchun Function ishlatish tavsiya etiladi
      const resStr = Number(result.toFixed(8)).toString();
      
      setHistory(prev => [{ exp: input, res: resStr, t: time.toLocaleTimeString() }, ...prev].slice(0, 5));
      setInput(resStr);
    } catch {
      setInput("Xato");
      setTimeout(() => setInput(""), 1500);
    }
  }, [input, isRadians, time]);

  // --- DAFTAR FUNKSIYALARI ---
  const addNote = () => {
    if (!newNote.trim()) return;
    const updatedNotes = [{ id: Date.now(), text: newNote, date: time.toLocaleDateString() }, ...notes];
    setNotes(updatedNotes);
    localStorage.setItem("notes", JSON.stringify(updatedNotes));
    setNewNote("");
  };

  const deleteNote = (id) => {
    const filtered = notes.filter(n => n.id !== id);
    setNotes(filtered);
    localStorage.setItem("notes", JSON.stringify(filtered));
  };

  return (
    <div className="dashboard-container">
      
      {/* CHAP TOMON: KALKULATOR VA TARIX */}
      <div className="glass-panel">
        <h3>🔢 Kalkulator</h3>
        <div className="calc-display">
          <div className="current-val">{input || "0"}</div>
        </div>
        <div className="grid-btns">
          <button className="danger" onClick={() => setInput("")}>AC</button>
          <button className="oper" onClick={() => setInput(prev => prev + "(")}>(</button>
          <button className="oper" onClick={() => setInput(prev => prev + ")")}>)</button>
          <button className="oper" onClick={() => setInput(prev => prev + "/")}>÷</button>
          
          {[7, 8, 9].map(n => <button key={n} onClick={() => setInput(p => p + n)}>{n}</button>)}
          <button className="oper" onClick={() => setInput(p => p + "*")}>×</button>
          
          {[4, 5, 6].map(n => <button key={n} onClick={() => setInput(p => p + n)}>{n}</button>)}
          <button className="oper" onClick={() => setInput(p => p + "-")}>-</button>
          
          {[1, 2, 3].map(n => <button key={n} onClick={() => setInput(p => p + n)}>{n}</button>)}
          <button className="oper" onClick={() => setInput(p => p + "+")}>+</button>
          
          <button onClick={() => setInput(p => p + "0")}>0</button>
          <button onClick={() => setInput(p => p + ".")}>.</button>
          <button className="oper" onClick={() => setInput(p => p + "Math.PI")}>π</button>
          <button style={{background: '#2ecc71'}} onClick={calculateResult}>=</button>
        </div>

        <div className="history-panel" style={{marginTop: '20px'}}>
          <p>📜 Oxirgi amallar:</p>
          {history.map((h, i) => (
            <div key={i} className="note-item" style={{fontSize: '0.8rem', cursor: 'pointer'}} onClick={() => setInput(h.exp)}>
              {h.exp} = <b>{h.res}</b>
            </div>
          ))}
        </div>
      </div>

      {/* O'RTA TOMON: KALENDAR VA VAQT */}
      <div className="glass-panel" style={{justifyContent: 'center', alignItems: 'center'}}>
        <div className="top-info">
          <div className="clock">{time.toLocaleTimeString()}</div>
          <p>{time.toLocaleDateString('uz-UZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        
        {/* Kalendar Vizualizatsiyasi (Sodda ko'rinish) */}
        <div className="calendar-grid" style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px', marginTop: '20px'}}>
           {/* Kalendar kunlari logic bu yerga keladi */}
           <p style={{gridColumn: '1/8', textAlign: 'center', color: 'var(--neon-cyan)'}}>Bugun diqqat markazida bo'ling!</p>
        </div>
        <div style={{marginTop: '30px', textAlign: 'center', opacity: 0.7}}>
            <p>"Vaqt - bu sizda bor bo'lgan eng qimmatli resurs."</p>
        </div>
      </div>

      {/* O'NG TOMON: MUHIM ESLATMALAR (DAFTAR) */}
      <div className="glass-panel">
        <h3>📝 Kunlik Daftar</h3>
        <input 
          className="note-input"
          placeholder="Muhim narsani yozing..."
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addNote()}
        />
        <button onClick={addNote} style={{background: 'var(--neon-purple)', marginBottom: '15px'}}>Saqlash</button>
        
        <div className="note-list">
          {notes.map(note => (
            <div key={note.id} className="note-item">
              <div style={{display: 'flex', justifyContent: 'space-between'}}>
                <small>{note.date}</small>
                <span onClick={() => deleteNote(note.id)} style={{cursor: 'pointer', color: '#ff4757'}}>×</span>
              </div>
              <p style={{margin: '5px 0'}}>{note.text}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default Dashboard;