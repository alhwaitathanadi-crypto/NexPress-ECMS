export class ArticleStatusChangedEvent {
  constructor(
    public readonly articleId: string,
    public readonly oldStatus: string,
    public readonly newStatus: string,
    public readonly authorId: string,
    public readonly title: string,
    public readonly siteId: string,
  ) {}
}

export class ArticleCommentedEvent {
  constructor(
    public readonly articleId: string,
    public readonly commentId: string,
    public readonly authorId: string,
    public readonly commenterName: string,
    public readonly siteId: string,
  ) {}
}
