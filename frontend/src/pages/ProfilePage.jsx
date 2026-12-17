import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Crown,
  Edit3,
  Plus,
  Shield,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService, profileService } from '../services/streamifyService';
import { getApiErrorMessage } from '../services/api';
import { PROFILE_AVATARS, getAvatarGradient, formatDate } from '../utils/formatters';
import { ErrorBanner } from '../components/StateFeedback';

const GENRE_OPTIONS = ['Sci-Fi', 'Action', 'Drama', 'Comedy', 'Thriller', 'Animation', 'Documentary', 'Mystery'];

const ProfilePage = () => {
  const { user, setUser, profiles, activeProfile, selectProfile, refreshProfiles } = useAuth();

  const [accountName, setAccountName] = useState(user?.name || '');
  const [accountMessage, setAccountMessage] = useState('');
  const [accountBusy, setAccountBusy] = useState(false);

  useEffect(() => {
    if (user?.name) {
      setAccountName(user.name);
    }
  }, [user?.name]);

  const [editingProfileId, setEditingProfileId] = useState(null);
  const [profileForm, setProfileForm] = useState({
    name: '',
    avatar: 'crimson',
    isKids: false,
    preferredGenres: ['Sci-Fi', 'Action'],
  });
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [profileBusy, setProfileBusy] = useState(false);
  const [error, setError] = useState('');

  const handleUpdateAccount = async (e) => {
    e.preventDefault();
    setError('');
    setAccountMessage('');
    setAccountBusy(true);
    try {
      const res = await authService.updateMe({ name: accountName });
      setUser(res.user);
      setAccountMessage('Account details saved!');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setAccountBusy(false);
    }
  };

  const openCreateForm = () => {
    setEditingProfileId(null);
    setProfileForm({
      name: '',
      avatar: 'crimson',
      isKids: false,
      preferredGenres: ['Sci-Fi', 'Drama'],
    });
    setShowProfileForm(true);
  };

  const openEditForm = (profile) => {
    setEditingProfileId(profile._id);
    setProfileForm({
      name: profile.name,
      avatar: profile.avatar || 'crimson',
      isKids: Boolean(profile.isKids),
      preferredGenres: profile.preferredGenres || [],
    });
    setShowProfileForm(true);
  };

  const toggleGenre = (genre) => {
    setProfileForm((prev) => {
      const exists = prev.preferredGenres.includes(genre);
      return {
        ...prev,
        preferredGenres: exists
          ? prev.preferredGenres.filter((g) => g !== genre)
          : [...prev.preferredGenres, genre],
      };
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setProfileBusy(true);
    try {
      if (editingProfileId) {
        await profileService.update(editingProfileId, profileForm);
      } else {
        await profileService.create(profileForm);
      }
      await refreshProfiles();
      setShowProfileForm(false);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setProfileBusy(false);
    }
  };

  const handleDeleteProfile = async (id) => {
    setError('');
    try {
      await profileService.remove(id);
      await refreshProfiles();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12 space-y-8 animate-fade-in-up relative">
      <div>
        <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white">Account & Viewer Profiles</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
          Manage your account details, subscription status, and up to 5 personalized household profiles.
        </p>
      </div>

      {error && <ErrorBanner message={error} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Account Card */}
        <div className="rounded-2xl bg-stream-card border border-stream-border p-6 space-y-5 shadow-sm dark:shadow-none">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-stream-accent flex items-center justify-center text-lg font-bold text-white">
              {(user?.name || 'U')[0].toUpperCase()}
            </div>
            <div>
              <h2 className="font-bold text-zinc-900 dark:text-white">{user?.name}</h2>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">{user?.email}</p>
            </div>
          </div>

          <div className="rounded-xl bg-stream-surface border border-stream-border p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-zinc-600 dark:text-zinc-400">Account Role</span>
              <span className="inline-flex items-center gap-1 font-semibold text-zinc-800 dark:text-zinc-200 uppercase">
                <Shield className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                {user?.role}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-600 dark:text-zinc-400">Subscription Tier</span>
              <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400 uppercase">
                <Crown className="w-3.5 h-3.5" />
                {user?.subscriptionTier || 'free'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-600 dark:text-zinc-400">Member Since</span>
              <span className="text-zinc-800 dark:text-zinc-200">{formatDate(user?.createdAt)}</span>
            </div>
          </div>

          <form onSubmit={handleUpdateAccount} className="space-y-3 pt-2 border-t border-stream-border">
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">Display Name</label>
            <input
              type="text"
              required
              minLength={2}
              value={accountName}
              onChange={(e) => setAccountName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-stream-surface border border-stream-border text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-stream-accent"
            />
            {accountMessage && <p className="text-xs text-emerald-600 dark:text-emerald-400">{accountMessage}</p>}
            <button
              type="submit"
              disabled={accountBusy}
              className="w-full py-2 rounded-xl bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-sm font-semibold text-zinc-900 dark:text-white transition"
            >
              {accountBusy ? 'Saving...' : 'Update Account'}
            </button>
          </form>

          <Link
            to="/subscription"
            className="block w-full text-center py-2.5 rounded-xl bg-stream-accent/15 border border-stream-accent/40 text-red-700 dark:text-red-200 hover:bg-stream-accent/25 text-xs font-semibold transition"
          >
            Manage Demo Subscription Plan
          </Link>
        </div>

        {/* Viewer Profiles */}
        <div className="lg:col-span-2 rounded-2xl bg-stream-card border border-stream-border p-6 space-y-6 shadow-sm dark:shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-stream-accent" />
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
                Viewer Profiles ({profiles.length}/5)
              </h2>
            </div>

            {profiles.length < 5 && (
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stream-accent hover:bg-stream-accentHover text-white text-xs font-semibold transition"
              >
                <Plus className="w-4 h-4" />
                Add Profile
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {profiles.map((profile) => {
              const isActive = activeProfile?._id === profile._id;
              return (
                <div
                  key={profile._id}
                  className={`rounded-xl p-4 border transition flex flex-col justify-between gap-4 ${
                    isActive
                      ? 'bg-red-50/70 dark:bg-zinc-800/70 border-stream-accent'
                      : 'bg-stream-surface border-stream-border hover:border-zinc-400 dark:hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getAvatarGradient(
                          profile.avatar
                        )} flex items-center justify-center text-lg font-extrabold text-white shadow`}
                      >
                        {profile.name[0]?.toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-zinc-900 dark:text-white">{profile.name}</h3>
                          {profile.isKids && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] font-semibold">
                              KIDS
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                          {(profile.preferredGenres || []).length > 0
                            ? profile.preferredGenres.join(', ')
                            : 'All genres'}
                        </p>
                      </div>
                    </div>

                    {isActive && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <UserCheck className="w-3.5 h-3.5" /> Active
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-stream-border/60">
                    <button
                      type="button"
                      onClick={() => selectProfile(profile)}
                      disabled={isActive}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                        isActive
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 cursor-default'
                          : 'bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200'
                      }`}
                    >
                      {isActive ? 'Selected' : 'Switch Profile'}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditForm(profile)}
                        className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
                        title="Edit Profile"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {profiles.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteProfile(profile._id)}
                          className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/10 transition"
                          title="Delete Profile"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Create / Edit Profile Form */}
          {showProfileForm && (
            <form
              onSubmit={handleSaveProfile}
              className="rounded-xl bg-stream-surface border border-stream-border p-5 space-y-4"
            >
              <h3 className="font-bold text-zinc-900 dark:text-white text-sm">
                {editingProfileId ? 'Edit Viewer Profile' : 'Create New Viewer Profile'}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">Profile Name</label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    placeholder="e.g., Family or Kids"
                    className="w-full px-3 py-2 rounded-lg bg-stream-card border border-stream-border text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-stream-accent"
                  />
                </div>

                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-sm text-zinc-800 dark:text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={profileForm.isKids}
                      onChange={(e) => setProfileForm({ ...profileForm, isKids: e.target.checked })}
                      className="rounded accent-stream-accent"
                    />
                    Kids-friendly profile
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">Avatar Theme</label>
                <div className="flex flex-wrap gap-2">
                  {PROFILE_AVATARS.map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setProfileForm({ ...profileForm, avatar: av.id })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 border transition ${
                        profileForm.avatar === av.id
                          ? 'border-zinc-900 dark:border-white bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-white'
                          : 'border-stream-border bg-stream-card text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full bg-gradient-to-br ${av.gradient}`} />
                      {av.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
                  Preferred Genres (powers home recommendations)
                </label>
                <div className="flex flex-wrap gap-2">
                  {GENRE_OPTIONS.map((genre) => {
                    const selected = profileForm.preferredGenres.includes(genre);
                    return (
                      <button
                        key={genre}
                        type="button"
                        onClick={() => toggleGenre(genre)}
                        className={`px-3 py-1 rounded-full text-xs border inline-flex items-center gap-1 transition ${
                          selected
                            ? 'bg-stream-accent text-white border-stream-accent'
                            : 'bg-stream-card text-zinc-700 dark:text-zinc-300 border-stream-border'
                        }`}
                      >
                        {selected && <Check className="w-3 h-3" />}
                        {genre}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  disabled={profileBusy}
                  className="px-4 py-2 rounded-xl bg-stream-accent hover:bg-stream-accentHover text-white text-xs font-semibold transition"
                >
                  {profileBusy ? 'Saving...' : editingProfileId ? 'Save Changes' : 'Create Profile'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowProfileForm(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-medium transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Developer Credit (Profile Page Only) */}
      <div className="pt-2 flex justify-end">
        <p className="text-xs font-medium tracking-wide text-zinc-500 dark:text-zinc-400">
          Developed by <span className="text-zinc-800 dark:text-zinc-200 font-semibold">Bhanu Vayalpati</span>
        </p>
      </div>
    </div>
  );
};

export default ProfilePage;
