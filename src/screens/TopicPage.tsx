import { useParams } from 'react-router-dom';
import { getLesson } from '../lessons/load';
import Topic from './Topic';

export default function TopicPage() {
  const { slug } = useParams();
  return <Topic lesson={slug !== undefined ? getLesson(slug) : undefined} />;
}
