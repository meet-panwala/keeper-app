import React, { useState, useEffect, useContext } from "react";
import Header from "./Header";
import Footer from "./Footer";
import Note from "./Note";
import CreateArea from "./CreateArea";
import SearchArea from "./SearchArea";
import Login from "./Login";
import Register from "./Register";
import { AuthContext } from "./Auth";

function App() {
  const { token, isLoggedIn, setToken, setIsLoggedIn } = useContext(AuthContext);
  const [notes, setNotes] = useState([]);
  const [filteredNotes, setFilteredNotes] = useState([]);
  const [showRegister, setShowRegister] = useState(false);

  // Fetch notes from backend
  useEffect(() => {
    if (!token) return;
    console.log("Fetching notes with token:", token.substring(0, 20) + "...");
    fetch("/api/notes", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        console.log("Notes fetch response status:", res.status);
        if (res.status === 401 || res.status === 403) {
          setToken("");
          setIsLoggedIn(false);
          return [];
        }
        if (!res.ok) {
          throw new Error('Failed to fetch notes');
        }
        return res.json();
      })
      .then(data => {
        console.log("Received notes data:", data);
        const notesData = data || [];
        setNotes(notesData);
        setFilteredNotes(notesData);
      })
      .catch(error => {
        console.error('Error fetching notes:', error);
        setNotes([]);
        setFilteredNotes([]);
      });
  }, [token, setToken, setIsLoggedIn]);

  function addNote(newNote) {
    fetch("/api/notes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(newNote)
    })
      .then(res => {
        if (res.status === 401 || res.status === 403) {
          setToken("");
          setIsLoggedIn(false);
          return;
        }
        if (!res.ok) {
          throw new Error('Failed to create note');
        }
        return res.json();
      })
      .then(data => {
        if (data) {
          setNotes(prevNotes => [...prevNotes, data]);
          setFilteredNotes(prevNotes => [...prevNotes, data]);
        }
      })
      .catch(error => {
        console.error('Error creating note:', error);
      });
  }

  function deleteNote(id) {
    fetch(`/api/notes/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (res.status === 401 || res.status === 403) {
          setToken("");
          setIsLoggedIn(false);
          return;
        }
        if (!res.ok) {
          throw new Error('Failed to delete note');
        }
        return res;
      })
      .then(() => {
        setNotes(prevNotes => prevNotes.filter(note => note._id !== id));
        setFilteredNotes(prevNotes => prevNotes.filter(note => note._id !== id));
      })
      .catch(error => {
        console.error('Error deleting note:', error);
      });
  }

  function editNote(id, updatedNote) {
    fetch(`/api/notes/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(updatedNote)
    })
      .then(res => {
        if (res.status === 401 || res.status === 403) {
          setToken("");
          setIsLoggedIn(false);
          return;
        }
        if (!res.ok) {
          throw new Error('Failed to update note');
        }
        return res.json();
      })
      .then(data => {
        if (data) {
          setNotes(prevNotes => 
            prevNotes.map(note => note._id === id ? data : note)
          );
          setFilteredNotes(prevNotes => 
            prevNotes.map(note => note._id === id ? data : note)
          );
        }
      })
      .catch(error => {
        console.error('Error updating note:', error);
      });
  }

  function handleSearch(searchTerm) {
    if (searchTerm.trim() === "") {
      setFilteredNotes(notes);
    } else {
      const filtered = notes.filter(note => 
        note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.content.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredNotes(filtered);
    }
  }

  function handleLogout() {
    setToken("");
    setIsLoggedIn(false);
  }

  if (!isLoggedIn) {
    return (
      <div>
        {showRegister ? (
          <Register onSwitch={() => setShowRegister(false)} />
        ) : (
          <Login onSwitch={() => setShowRegister(true)} />
        )}
      </div>
    );
  }

  return (
    <div className="keeper-container">
      <Header />
      <div className="main-content">
        <div className="top-controls">
          <SearchArea onSearch={handleSearch} />
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
        <CreateArea onAdd={addNote} />
        <div className="notes-grid">
          {filteredNotes.map((noteItem) => (
            <Note
              key={noteItem._id}
              id={noteItem._id}
              title={noteItem.title}
              content={noteItem.content}
              onDelete={deleteNote}
              onEdit={editNote}
            />
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default App;