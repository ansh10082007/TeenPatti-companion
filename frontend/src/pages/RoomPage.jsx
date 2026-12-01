// Import React hooks
import { useEffect, useMemo, useState } from 'react';

// Import React Router hooks
import { useNavigate, useParams } from 'react-router-dom';

// Import icons
import {
  Copy,
  Crown,
  Eye,
  Hand,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Users
} from 'lucide-react';

// Import API and socket connection
import { getRoom } from '../services/api';
import { socket } from '../services/socket';

// Helper function to emit socket events using promises
const call = (event, data = {}) =>
  new Promise(resolve => socket.emit(event, data, resolve));

export default function RoomPage() {

  // Get room code from URL and navigation function
  const { code } = useParams();
  const nav = useNavigate();

  // Store room information, errors and custom bet amount
  const [room, setRoom] = useState(null);
  const [error, setError] = useState('');
  const [bet, setBet] = useState('');

  // Get the current player's session from localStorage
  const session = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('ttp-session'));
    } catch {
      return null;
    }
  }, []);

  // Find the current player inside the room
  const me = room?.players.find(p => p.id === session?.playerId);

  // Check whether it is the current player's turn
  const isTurn = room?.game?.turnPlayerId === me?.id;

  // Calculate the minimum and maximum allowed bet
  const range =
    room?.game && me
      ? (
          me.status === 'SEEN'
            ? {
                min: room.game.currentStake * 2,
                max: room.game.currentStake * 4
              }
            : {
                min: room.game.currentStake,
                max: room.game.currentStake * 2
              }
        )
      : null;

  // Connect to the room and listen for real-time updates
  useEffect(() => {

    // Redirect if session is missing or room code doesn't match
    if (!session || session.code !== code) return nav('/');

    // Fetch initial room information from the server
    getRoom(code, session.token)
      .then(x => setRoom(x.room))
      .catch(() => nav('/'));

    // Connect socket to the server
    socket.connect();

    // Join the room using the session token
    socket.emit(
      'room:connect',
      {
        code,
        sessionToken: session.token
      },
      r => {
        if (!r.ok) setError(r.error);
      }
    );

    // Listen for room updates from the server
    socket.on('room:update', setRoom);

    // Remove listener and disconnect when component unmounts
    return () => {
      socket.off('room:update', setRoom);
      socket.disconnect();
    };

  }, [code]);

  // Handle game actions like betting, packing and starting
  const action = async (event, payload) => {
    const r = await call(event, payload);

    // Display error if action fails
    if (!r.ok) {
      setError(r.error);
    } else {
      setError('');
    }
  };

  // Show loading screen until room and player information is available
  if (!room || !me) {
    return <main className="loading">Connecting to your table…</main>;
  }

  // Find the player whose turn it is
  const turn = room.players.find(
    p => p.id === room.game?.turnPlayerId
  );

  // Find the winner of the current hand
  const winner = room.players.find(
    p => p.id === room.game?.winnerId
  );

  return (
    <main className="room">

      {/* Header section */}
      <header>

        <a className="brand" href="/">
          <span>♠</span> PATTI POINTS
        </a>

        {/* Room code with copy button */}
        <div className="code">
          ROOM <b>{room.code}</b>

          <button onClick={() => navigator.clipboard.writeText(room.code)}>
            <Copy size={14} />
          </button>
        </div>

        <div className="connected">
          <Radio size={14} /> LIVE
        </div>

      </header>

      {/* Display error messages */}
      {error && <div className="toast">{error}</div>}

      {/* Show lobby or game board depending on room status */}
      {room.status === 'LOBBY' ? (

        <Lobby room={room} me={me} action={action} />

      ) : (

        <section className="board">

          {/* Game information and current turn */}
          <div className="topline">

            <div>
              <span>ROUND {room.game.round}</span>

              <h2>
                {room.status === 'ENDED'
                  ? `${winner?.name} wins the hand`
                  : room.status === 'PAUSED'
                    ? 'Hand paused'
                    : `${turn?.name}'s turn`}
              </h2>
            </div>

            {/* Display total points in the pot */}
            <div className="pot">
              <span>TABLE POT</span>

              <b>
                {room.game.settledPot ?? room.game.pot}
                <small> PTS</small>
              </b>
            </div>

          </div>

          {/* Table showing all players */}
          <div className="table">

            <div className="felt">

              {/* Display current stake */}
              <div className="stake">
                <span>CURRENT STAKE</span>
                <b>{room.game.currentStake}</b>
                <small>POINTS</small>
              </div>

              {/* Display every player and their status */}
              {room.players.map((p, i) => (

                <div
                  className={`seat seat-${i} ${
                    p.id === room.game.turnPlayerId ? 'turn' : ''
                  }`}
                  key={p.id}
                >

                  <div className="avatar">
                    {p.name[0]}
                  </div>

                  <div>

                    <strong>
                      {p.name}

                      {p.isHost && <Crown size={13} />}
                    </strong>

                    <span>{p.status}</span>

                    <em>{p.balance} pts</em>

                  </div>

                </div>

              ))}

            </div>

          </div>

          {/* Game action section */}
          {room.status === 'ENDED' ? (

            // Display winner and option to start next round
            <div className="actions ended">

              <p>
                Pot settled automatically to <b>{winner?.name}</b>.
              </p>

              {me.isHost && (

                <button
                  className="primary"
                  onClick={() =>
                    action('game:start', {
                      firstPlayerId: room.players[0].id
                    })
                  }
                >
                  <RotateCcw size={17} /> START NEXT ROUND
                </button>

              )}

            </div>

          ) : (

            <div className="actions">

              {/* Show betting controls only when it is your turn */}
              {isTurn && room.status === 'PLAYING' ? (

                <>

                  <div className="your-turn">
                    <span>YOUR TURN · {me.status}</span>

                    <b>
                      Bet range: {range.min} – {range.max} points
                    </b>
                  </div>

                  {/* Blind player can choose to see their cards */}
                  {me.status === 'BLIND' && (

                    <button
                      className="secondary"
                      onClick={() => action('game:see')}
                    >
                      <Eye size={17} /> SEE CARDS
                    </button>

                  )}

                  {/* Quick betting options */}
                  <div className="bet-row">

                    {[range.min, Math.floor((range.min + range.max) / 2), range.max].map(n => (

                      <button
                        key={n}
                        onClick={() => action('game:bet', { amount: n })}
                      >
                        {n} PTS
                      </button>

                    ))}

                  </div>

                  {/* Custom bet input and pack option */}
                  <div className="custom">

                    <input
                      type="number"
                      value={bet}
                      placeholder="Custom bet"
                      onChange={e => setBet(e.target.value)}
                    />

                    <button
                      onClick={() =>
                        action('game:bet', { amount: bet })
                      }
                    >
                      PLACE BET
                    </button>

                    <button
                      className="pack"
                      onClick={() => action('game:pack')}
                    >
                      <Hand size={16} /> PACK
                    </button>

                  </div>

                </>

              ) : (

                // Show waiting message when it is another player's turn
                <div className="waiting">
                  {room.status === 'PAUSED'
                    ? 'The host has paused this hand.'
                    : `Waiting for ${turn?.name} to play…`}
                </div>

              )}

              {/* Host-only controls */}
              {me.isHost && (

                <div className="host-controls">

                  <span>HOST CONTROLS</span>

                  {/* Pause or resume the current hand */}
                  {room.status === 'PAUSED' ? (

                    <button
                      onClick={() =>
                        action('game:host', { action: 'resume' })
                      }
                    >
                      <Play size={14} /> Resume
                    </button>

                  ) : (

                    <button
                      onClick={() =>
                        action('game:host', { action: 'pause' })
                      }
                    >
                      <Pause size={14} /> Pause
                    </button>

                  )}

                  {/* Host can manually declare a winner */}
                  <select
                    defaultValue=""
                    onChange={e =>
                      e.target.value &&
                      action('game:host', {
                        action: 'declare',
                        winnerId: e.target.value
                      })
                    }
                  >

                    <option value="">
                      Declare physical winner…
                    </option>

                    {room.players
                      .filter(p => p.status !== 'PACKED')
                      .map(p => (

                        <option value={p.id} key={p.id}>
                          {p.name}
                        </option>

                      ))}

                  </select>

                </div>

              )}

            </div>

          )}

        </section>

      )}

      {/* Display recent table activity */}
      <aside className="feed">

        <h3>TABLE ACTIVITY</h3>

        {room.activity.slice(0, 6).map((a, i) => (
          <p key={i}>{a.text}</p>
        ))}

      </aside>

    </main>
  );
}

// Lobby component handles the waiting area before the game starts
function Lobby({ room, me, action }) {

  // Store the ID of the player who will play first
  const [first, setFirst] = useState(room.players[0]?.id);

  return (

    <section className="lobby">

      {/* Lobby introduction */}
      <div className="lobby-info">

        <span>TEEN PATTI · OFFLINE PLAY</span>

        <h1>Your table is ready.</h1>

        <p>
          Deal physical cards when the host starts.
          Every balance below is a fictional point balance.
        </p>

        {/* Display room statistics */}
        <div className="stats">

          <div>
            <small>BOOT</small>
            <b>{room.bootAmount} pts</b>
          </div>

          <div>
            <small>STARTING</small>
            <b>{room.startingBalance} pts</b>
          </div>

          <div>
            <small>PLAYERS</small>
            <b>{room.players.length} / {room.maxPlayers}</b>
          </div>

        </div>

      </div>

      {/* Player list and host controls */}
      <div className="player-list">

        <h2>AT THE TABLE</h2>

        {/* Display all players in the lobby */}
        {room.players.map(p => (

          <div key={p.id}>

            <span className="avatar">
              {p.name[0]}
            </span>

            <b>{p.name}</b>

            {p.isHost && <em>HOST</em>}

            <small>
              {p.connected ? 'online' : 'away'}
            </small>

          </div>

        ))}

        {/* Only the host can select the first player and start */}
        {me.isHost ? (

          <>

            <label>

              FIRST PLAYER

              <select
                value={first}
                onChange={e => setFirst(e.target.value)}
              >

                {room.players.map(p => (

                  <option value={p.id} key={p.id}>
                    {p.name}
                  </option>

                ))}

              </select>

            </label>

            <button
              className="primary"
              onClick={() =>
                action('game:start', { firstPlayerId: first })
              }
            >
              START GAME
            </button>

          </>

        ) : (

          // Non-host players wait until the host starts the game
          <p className="waiting">
            Waiting for the host to start the game.
          </p>

        )}

      </div>

    </section>

  );
}