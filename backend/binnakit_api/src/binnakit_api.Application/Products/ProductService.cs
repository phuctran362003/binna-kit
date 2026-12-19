using binnakit_api.Application.Common.Interfaces;
using binnakit_api.Application.Products.Dtos;
using binnakit_api.Domain.Entities;

namespace binnakit_api.Application.Products;

public sealed class ProductService : IProductService
{
    private const string ProductsCacheKey = "products:all";

    private readonly IUnitOfWork _unitOfWork;

    public ProductService(
        IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<IReadOnlyList<ProductDto>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var products = await _unitOfWork.Products.GetAllAsync();
        var result = products.Select(Map).ToList();


        return result;
    }

    public async Task<ProductDto?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var product = await _unitOfWork.Products.GetByIdAsync(id);
        return product is null ? null : Map(product);
    }

    public async Task<ProductDto> CreateAsync(
        CreateProductRequest request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var product = Product.Create(request.Name, request.Price);

        await _unitOfWork.Products.AddAsync(product);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Map(product);
    }

    private ProductDto Map(Product product) =>
        ProductDto.FromEntity(product);
}
