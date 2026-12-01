// ==========================================
// 1. IMPORTS
// ==========================================

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    ArrowRight,
    Check,
    CircleDot,
    Crown,
    Users
} from 'lucide-react';

import { createRoom, joinRoom } from '../services/api';


// ==========================================
// 2. REUSABLE FIELD COMPONENT
// ==========================================

const Field = ({ label, ...props }) => {
    return (
        <label>
            <span>{label}</span>
            <input {...props} />
        </label>
    );
};


// ==========================================
// 3. MAIN LANDING PAGE COMPONENT
// ==========================================

export default function LandingPage() {

    // --------------------------------------
    // A. NAVIGATION
    // --------------------------------------

    const nav = useNavigate();


    // --------------------------------------
    // B. STATE VARIABLES
    // --------------------------------------

    const [mode, setMode] = useState('create');

    const [error, setError] = useState('');

    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        name: '',
        code: '',
        startingBalance: 1000,
        maxPlayers: 6,
        bootAmount: 10
    });


    // --------------------------------------
    // C. HANDLE INPUT CHANGES
    // --------------------------------------

    const change = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };


    // --------------------------------------
    // D. HANDLE FORM SUBMISSION
    // --------------------------------------

    const submit = async (e) => {

        e.preventDefault();

        setLoading(true);
        setError('');

        try {
            const response = mode === 'create'? await createRoom(form): await joinRoom(form);

            // Store session information

            localStorage.setItem(
                'ttp-session',
                JSON.stringify({
                    token: response.sessionToken,
                    playerId: response.playerId,
                    code: response.room.code
                })
            );


            // Navigate to the room

            nav(`/room/${response.room.code}`);

        } catch (e) {
            setError(
                e.response?.data?.error ||
                'Could not connect. Is the API running?'
            );
        } finally {
            setLoading(false);
        }
    };


    // ======================================
    // 4. JSX - USER INTERFACE
    // ======================================

    return (
        <main>
            {/* NAVIGATION BAR */}
            <nav>
                <a className="brand" href="/">
                    <span>♠</span> PATTI POINTS
                </a>
                <div className="nav-note">
                    OFFLINE GAME COMPANION
                </div>
            </nav>


            {/* HERO SECTION */}
            <section className="hero">
                <div className="hero-copy">
                    <div className="eyebrow">
                        TRADITIONAL TEEN PATTI · ZERO MONEY
                    </div>

                    <h1>
                        Your cards.<br />
                        <i>Your friends.</i><br />
                        We handle the points.
                    </h1>

                    <p>
                        Bring the deck. Bring the people.
                        We’ll track every boot, bet and win —
                        so nobody has to do mental math.
                    </p>

                    <div className="pill-row">
                        <span>
                            <Check size={15} /> No accounts
                        </span>

                        <span>
                            <Check size={15} /> No real money
                        </span>
                    </div>

                </div>


                {/* ROOM CREATION / JOINING CARD */}

                <div className="hero-card">
                    <div className="card-head">
                        <span>
                            {mode === 'create'
                                ? 'START A TABLE'
                                : 'FIND YOUR TABLE'}
                        </span>

                        <div className="dots">
                            <i />
                            <i />
                            <i />
                        </div>

                    </div>


                    {/* CREATE / JOIN SWITCH */}

                    <div className="switch">
                        <button className={mode === 'create' ? 'active' : ''} onClick={() => setMode('create')}>
                            CREATE ROOM
                        </button>

                        <button className={mode === 'join' ? 'active' : ''} onClick={() => setMode('join')}>
                            JOIN ROOM
                        </button>
                    </div>


                    {/* FORM */}

                    <form onSubmit={submit}>

                        {/* ROOM CODE - ONLY FOR JOINING */}
                        {mode === 'join' && (
                            <Field
                                label="ROOM CODE"
                                name="code"
                                value={form.code}
                                placeholder="TTP-8291"
                                onChange={change}
                            />
                        )}


                        {/* PLAYER NAME */}

                        <Field
                            label="YOUR DISPLAY NAME"
                            name="name"
                            value={form.name}
                            placeholder="e.g. Ansh"
                            onChange={change}
                        />


                        {/* ROOM SETTINGS - ONLY FOR CREATING */}

                        {mode === 'create' && (

                            <div className="grid">

                                <Field
                                    label="STARTING POINTS"
                                    type="number"
                                    min="10"
                                    name="startingBalance"
                                    value={form.startingBalance}
                                    onChange={change}
                                />

                                <Field
                                    label="BOOT AMOUNT"
                                    type="number"
                                    min="1"
                                    name="bootAmount"
                                    value={form.bootAmount}
                                    onChange={change}
                                />

                                <Field
                                    label="MAX PLAYERS"
                                    type="number"
                                    min="2"
                                    max="12"
                                    name="maxPlayers"
                                    value={form.maxPlayers}
                                    onChange={change}
                                />

                            </div>
                        )}


                        {/* ERROR MESSAGE */}

                        {error && (
                            <div className="error">
                                {error}
                            </div>
                        )}


                        {/* SUBMIT BUTTON */}

                        <button
                            className="primary"
                            disabled={loading}
                        >
                            {loading
                                ? 'CONNECTING…'
                                : mode === 'create'
                                    ? 'CREATE ROOM'
                                    : 'JOIN ROOM'}

                            <ArrowRight size={18} />
                        </button>

                    </form>


                    <small>
                        Virtual points only. For friendly games.
                    </small>

                </div>

            </section>


            {/* THREE STEPS SECTION */}

            <section className="steps">

                <article>
                    <b>01</b>
                    <CircleDot />

                    <h3>Create a room</h3>

                    <p>
                        Set points, boot and player limit in seconds.
                    </p>
                </article>


                <article>
                    <b>02</b>
                    <Users />

                    <h3>Share the code</h3>

                    <p>
                        Friends join from their own phones. No sign-up.
                    </p>
                </article>


                <article>
                    <b>03</b>
                    <Crown />

                    <h3>Play in person</h3>

                    <p>
                        Use real cards; we settle the virtual points.
                    </p>
                </article>

            </section>

        </main>
    );
}