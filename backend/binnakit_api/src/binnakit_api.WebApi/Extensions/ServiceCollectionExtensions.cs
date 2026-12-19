using Microsoft.Extensions.DependencyInjection;

namespace binnakit_api.WebApi.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddApiServices(this IServiceCollection services)
    {
        ArgumentNullException.ThrowIfNull(services);

        services.AddControllers(options =>
        {
        });

        services.AddOpenApi();
        services.AddProblemDetails();

        return services;
    }
}
