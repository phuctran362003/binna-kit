using binnakit_api.Domain.Entities;

namespace binnakit_api.Application.Products.Dtos;

public sealed record ProductDto(
    Guid Id,
    string Name,
    decimal Price,
    string Status,
    DateTime CreatedAt)
{
    public static ProductDto FromEntity(Product product) =>
        new(product.Id, product.Name, product.Price, product.Status, product.CreatedAt);
}
