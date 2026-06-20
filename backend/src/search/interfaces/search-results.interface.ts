import { Article } from '../../articles/entities/article.entity';
import { User } from '../../users/entities/user.entity';
import { Asset } from '../../media/entities/asset.entity';
import { Tag } from '../../tags/entities/tag.entity';

export interface SearchResults {
  articles: Article[];
  authors: User[];
  media: Asset[];
  tags: Tag[];
}
