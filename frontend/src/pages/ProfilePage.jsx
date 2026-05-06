import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { User, Bookmark, Clock, Edit3, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { profileAPI } from '../services/api';
import { useAuthStore } from '../store';
import SchemeCard from '../components/SchemeCard';

const OCCUPATIONS = ['farmer','student','entrepreneur','self-employed','daily wager','unemployed','worker','teacher','fisherman','artisan'];
const STATES = ['Andhra Pradesh','Bihar','Delhi','Gujarat','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Punjab','Rajasthan','Tamil Nadu','Telangana','Uttar Pradesh','West Bengal'];

export default function ProfilePage() {
  const { user, updateProfile: updateStore } = useAuthStore();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({});
  const [activeTab, setActiveTab] = useState('saved');

  const { data, isLoading } = useQuery({ queryKey: ['profile'], queryFn: profileAPI.get });
  const { data: historyData } = useQuery({ queryKey: ['searchHistory'], queryFn: profileAPI.getHistory });

  const updateMutation = useMutation({
    mutationFn: (d) => profileAPI.update(d),
    onSuccess: (res) => {
      toast.success('Profile updated successfully.');
      updateStore(res.data.data.user.profile);
      queryClient.invalidateQueries(['profile']);
      setEditing(false);
    },
    onError: () => toast.error('Failed to update profile.'),
  });

  if (isLoading) return (
    <div className="page-section py-8 max-w-5xl">
      <div className="skeleton h-8 w-48 mb-6" />
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card space-y-4"><div className="skeleton h-16 w-16 rounded-full mx-auto" /></div>
        <div className="lg:col-span-2 card space-y-3">{[1,2,3,4].map(i=><div key={i} className="skeleton h-10 w-full rounded-xl" />)}</div>
      </div>
    </div>
  );

  const profile = data?.data?.data?.user;
  const savedSchemes = profile?.savedSchemes || [];
  const history = historyData?.data?.data?.history || [];
  const initials = profile?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || 'U';

  const startEdit = () => { setProfileForm({ ...profile?.profile }); setEditing(true); };

  return (
    <div className="page-section py-8 max-w-5xl animate-fade-in">
      <h1 className="font-display text-2xl font-bold text-charcoal mb-6">My Profile</h1>
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <div className="card text-center">
          <div className="w-16 h-16 rounded-full bg-indigo flex items-center justify-center text-white text-xl font-bold mx-auto mb-3 shadow-glow">{initials}</div>
          <h2 className="font-display font-bold text-charcoal text-lg">{profile?.name}</h2>
          <p className="text-gray-500 text-sm">{profile?.email}</p>
          <span className="badge badge-indigo mt-2 capitalize">{profile?.role}</span>
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">
            <div className="text-center"><p className="font-bold text-charcoal text-xl">{savedSchemes.length}</p><p className="text-xs text-gray-500">Saved</p></div>
            <div className="text-center"><p className="font-bold text-charcoal text-xl">{history.length}</p><p className="text-xs text-gray-500">Searches</p></div>
          </div>
        </div>

        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-charcoal flex items-center gap-2"><User size={16} className="text-indigo" /> Your Details</h2>
            {!editing ? (
              <button onClick={startEdit} className="btn-ghost text-sm gap-1.5"><Edit3 size={14} /> Edit</button>
            ) : (
              <div className="flex gap-2">
                <button onClick={() => setEditing(false)} className="btn-ghost text-sm gap-1.5"><X size={14} /> Cancel</button>
                <button onClick={() => updateMutation.mutate({ profile: profileForm })} disabled={updateMutation.isPending} className="btn-primary text-sm gap-1.5">
                  <Save size={14} /> {updateMutation.isPending ? 'Saving...' : 'Save'}
                </button>
              </div>
            )}
          </div>
          {!editing ? (
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[['Occupation', profile?.profile?.occupation],['Income', profile?.profile?.income ? `₹${Number(profile.profile.income).toLocaleString('en-IN')}` : null],['Gender', profile?.profile?.gender],['State', profile?.profile?.state],['Category', profile?.profile?.category?.toUpperCase()]].map(([label, val]) => (
                <div key={label} className="bg-cream rounded-xl p-3"><p className="text-xs text-gray-500 mb-0.5">{label}</p><p className="font-semibold text-charcoal capitalize">{val || '—'}</p></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label text-xs">Occupation</label>
                <select value={profileForm.occupation || ''} onChange={e => setProfileForm(f => ({ ...f, occupation: e.target.value }))} className="input text-sm appearance-none">
                  <option value="">Select</option>{OCCUPATIONS.map(o=><option key={o} value={o}>{o.charAt(0).toUpperCase()+o.slice(1)}</option>)}
                </select></div>
              <div><label className="label text-xs">Annual Income (₹)</label>
                <input type="number" value={profileForm.income || ''} onChange={e => setProfileForm(f => ({ ...f, income: Number(e.target.value) }))} placeholder="e.g. 250000" className="input text-sm" /></div>
              <div><label className="label text-xs">Gender</label>
                <select value={profileForm.gender || ''} onChange={e => setProfileForm(f => ({ ...f, gender: e.target.value }))} className="input text-sm appearance-none">
                  <option value="">Select</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                </select></div>
              <div><label className="label text-xs">State</label>
                <select value={profileForm.state || ''} onChange={e => setProfileForm(f => ({ ...f, state: e.target.value }))} className="input text-sm appearance-none">
                  <option value="">Select</option>{STATES.map(s=><option key={s} value={s}>{s}</option>)}
                </select></div>
              <div><label className="label text-xs">Category</label>
                <select value={profileForm.category || ''} onChange={e => setProfileForm(f => ({ ...f, category: e.target.value }))} className="input text-sm appearance-none">
                  <option value="">Select</option>{['general','sc','st','obc','ews'].map(c=><option key={c} value={c}>{c.toUpperCase()}</option>)}
                </select></div>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-1 mb-5 border-b border-gray-200">
        {[{id:'saved',icon:Bookmark,label:'Saved Schemes'},{id:'history',icon:Clock,label:'Search History'}].map(tab=>(
          <button key={tab.id} onClick={()=>setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-all ${activeTab===tab.id?'border-indigo text-indigo':'border-transparent text-gray-500 hover:text-charcoal'}`}>
            <tab.icon size={14}/> {tab.label}
            {tab.id==='saved'&&savedSchemes.length>0&&<span className="badge badge-indigo ml-1">{savedSchemes.length}</span>}
          </button>
        ))}
      </div>

      {activeTab==='saved'&&(savedSchemes.length===0?(
        <div className="text-center py-16 text-gray-400"><Bookmark size={36} className="mx-auto mb-3 opacity-40"/><p className="font-medium">No saved schemes yet.</p></div>
      ):(
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">{savedSchemes.map(s=><SchemeCard key={s._id} scheme={s} savedIds={savedSchemes.map(x=>x._id)}/>)}</div>
      ))}

      {activeTab==='history'&&(history.length===0?(
        <div className="text-center py-16 text-gray-400"><Clock size={36} className="mx-auto mb-3 opacity-40"/><p className="font-medium">No search history yet.</p></div>
      ):(
        <div className="space-y-2">{history.map((h,i)=>(
          <div key={i} className="card flex items-center justify-between gap-4">
            <div><p className="text-sm font-medium text-charcoal">{h.query}</p><p className="text-xs text-gray-400">{new Date(h.searchedAt).toLocaleDateString('en-IN')}</p></div>
            <span className="badge badge-indigo">{h.resultsCount} results</span>
          </div>
        ))}</div>
      ))}
    </div>
  );
}
