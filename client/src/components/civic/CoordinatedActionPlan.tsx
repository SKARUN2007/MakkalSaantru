import React, { useState } from 'react';
import { CheckCircle2, Lock, ArrowDown, Play, AlertCircle, Layers } from 'lucide-react';
import { CaseDomainTaskUI, updateDomainTaskStatus } from '../../services/crossDomainService';

interface CoordinatedActionPlanProps {
  reportId: string;
  tasks: CaseDomainTaskUI[];
  userRole?: 'CITIZEN' | 'INSPECTOR' | 'ADMIN';
  onTaskUpdated?: () => void;
}

export const CoordinatedActionPlan: React.FC<CoordinatedActionPlanProps> = ({
  tasks,
  userRole = 'CITIZEN',
  onTaskUpdated,
}) => {
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const sortedTasks = [...tasks].sort((a, b) => a.sequence - b.sequence);
  const completedCount = sortedTasks.filter((t) => t.status === 'COMPLETED').length;
  const pct = sortedTasks.length > 0 ? Math.round((completedCount / sortedTasks.length) * 100) : 0;

  const handleUpdateStatus = async (taskId: string, targetStatus: string) => {
    setUpdatingTaskId(taskId);
    setErrorMessage(null);
    try {
      await updateDomainTaskStatus(taskId, targetStatus, '');
      if (onTaskUpdated) onTaskUpdated();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update task status');
    } finally {
      setUpdatingTaskId(null);
    }
  };

  return (
    <div className="civic-card" style={{ marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.9rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Layers size={18} style={{ color: 'var(--brand-primary)' }} />
          <div>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--brand-primary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Dependency Workflow
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Coordinated Action Plan</h3>
          </div>
        </div>

        <span className="font-mono" style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>
          {completedCount}/{sortedTasks.length} Done ({pct}%)
        </span>
      </div>

      <div style={{ height: '6px', borderRadius: '999px', background: 'var(--bg-card-secondary)', overflow: 'hidden', marginBottom: '1.25rem' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: 'var(--brand-primary)', transition: 'width 0.3s ease' }} />
      </div>

      {errorMessage && (
        <div style={{ background: 'var(--color-red-light)', border: '1px solid var(--color-red-border)', color: 'var(--color-red)', padding: '0.7rem 0.9rem', borderRadius: '8px', fontSize: '0.82rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertCircle size={16} />
          <span>{errorMessage}</span>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        {sortedTasks.map((task, index) => {
          const isCompleted = task.status === 'COMPLETED';
          const isInProgress = task.status === 'IN_PROGRESS';
          const isPending = task.status === 'PENDING';

          const previousTask = sortedTasks.find((t) => t.id === task.dependsOnTaskId || t.sequence === task.sequence - 1);
          const isLocked = isPending && previousTask && previousTask.status !== 'COMPLETED' && previousTask.status !== 'SKIPPED';

          return (
            <React.Fragment key={task.id}>
              <div
                style={{
                  background: isCompleted ? 'var(--color-green-light)' : isInProgress ? 'var(--brand-primary-soft)' : 'var(--bg-subtle)',
                  border: `1px solid ${isCompleted ? 'var(--color-green-border)' : isInProgress ? 'var(--brand-primary)' : 'var(--border-subtle)'}`,
                  borderRadius: '12px',
                  padding: '1rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.9rem',
                  opacity: isLocked ? 0.72 : 1,
                }}
              >
                <div
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    background: isCompleted ? '#0B7A4B' : isInProgress ? '#0F3D8A' : 'var(--bg-card-secondary)',
                    color: isCompleted || isInProgress ? '#FFFFFF' : 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.82rem',
                    flexShrink: 0,
                  }}
                >
                  {isCompleted ? <CheckCircle2 size={16} /> : isLocked ? <Lock size={14} /> : index + 1}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <span className="font-mono" style={{ fontSize: '0.7rem', fontWeight: 700, background: 'var(--bg-card)', padding: '0.15rem 0.45rem', borderRadius: '5px', border: '1px solid var(--border-subtle)' }}>
                        {task.domain}
                      </span>
                      <h4 style={{ fontSize: '0.94rem', fontWeight: 700, margin: 0 }}>{task.title}</h4>
                    </div>

                    <span className={isCompleted ? 'badge badge-consistent' : isLocked ? 'badge badge-review' : 'badge badge-review'}>
                      {isCompleted ? 'Completed' : isInProgress ? 'In Progress' : isLocked ? 'Locked' : 'Waiting'}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{task.action}</p>

                  {task.notes && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--color-green)', marginTop: '0.35rem', fontWeight: 600 }}>
                      Note: {task.notes}
                    </div>
                  )}

                  {(userRole === 'INSPECTOR' || userRole === 'ADMIN') && (isPending || isInProgress) && !isLocked && (
                    <div style={{ marginTop: '0.65rem', paddingTop: '0.55rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', gap: '0.5rem' }}>
                      {isPending && (
                        <button
                          type="button"
                          disabled={updatingTaskId === task.id}
                          onClick={() => handleUpdateStatus(task.id, 'IN_PROGRESS')}
                          className="btn-primary"
                          style={{ padding: '0.36rem 0.75rem', fontSize: '0.76rem' }}
                        >
                          <Play size={13} /> Start Task
                        </button>
                      )}
                      {isInProgress && (
                        <button
                          type="button"
                          disabled={updatingTaskId === task.id}
                          onClick={() => handleUpdateStatus(task.id, 'COMPLETED')}
                          className="btn-primary"
                          style={{ background: '#0B7A4B', color: '#FFFFFF', padding: '0.36rem 0.75rem', fontSize: '0.76rem' }}
                        >
                          <CheckCircle2 size={13} /> Mark Complete
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {index < sortedTasks.length - 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', margin: '-0.2rem 0' }}>
                  <ArrowDown size={16} style={{ color: 'var(--text-subtle)' }} />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
