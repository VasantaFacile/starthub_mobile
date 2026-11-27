import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { View } from 'react-native';
import { ProtectedScreen } from '@/components/layout/ProtectedScreen';
import { AppText, Button, Card, Input, QueryView, Sheet, toast } from '@/components/ui';
import { getErrorMessage, http } from '@/core/api/client';
import { ENDPOINTS } from '@/core/api/endpoints';
import { formatDate } from '@/core/utils/date';
import { useAuth } from '@/features/auth/useAuth';

export interface Announcement { id: string; title: string; body: string; date: string; author: string }

export function AnnouncementsScreen() {
  const { can } = useAuth();
  const query = useQuery({ queryKey: ['announcements'], queryFn: () => http.get<Announcement[]>(ENDPOINTS.announcements) });
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const post = useMutation({
    mutationFn: (input: { title: string; body: string }) => http.post(ENDPOINTS.announcements, input),
    onSuccess: () => {
      toast.success('Announcement posted');
      setOpen(false);
      setTitle('');
      setBody('');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
  return (
    <>
      <ProtectedScreen title="Announcements" back footer={can('announcements.create') ? <Button title="New announcement" icon="megaphone-outline" onPress={() => setOpen(true)} /> : undefined}>
        <QueryView query={query} empty={{ title: 'No announcements', icon: 'megaphone-outline' }}>
          {(data) => (
            <View className="gap-3">
              {data.map((a) => (
                <Card key={a.id}>
                  <AppText variant="subheading">{a.title}</AppText>
                  <AppText className="my-2">{a.body}</AppText>
                  <AppText variant="caption">{a.author} · {formatDate(a.date)}</AppText>
                </Card>
              ))}
            </View>
          )}
        </QueryView>
      </ProtectedScreen>
      <Sheet visible={open} title="New announcement" onClose={() => setOpen(false)}>
        <Input label="Title" value={title} onChangeText={setTitle} maxLength={80} />
        <Input label="Message" value={body} onChangeText={setBody} multiline maxLength={500} />
        <Button title="Send to everyone" disabled={!title.trim() || !body.trim()} loading={post.isPending} onPress={() => post.mutate({ title: title.trim(), body: body.trim() })} />
      </Sheet>
    </>
  );
}
